import type { Metadata } from "next";
import { alternates } from "@/lib/canonical";
import { newsData } from "@/lib/article-search";
import Link from "next/link";
import { notFound } from "next/navigation";
import "@/components/interactives.css";
import "@/components/news.css";
import briefingsJson from "@/data/briefings/_index.json";
import suppressedJson from "@/data/briefings/_suppressed.json";
import { briefingSuppressed } from "@/lib/i18n/briefing";
import type { Briefing } from "@/lib/briefing";
import PageHead from "@/components/PageHead";
import EmailSignup from "@/components/weekly/EmailSignup";
import WeeklyIssue from "@/components/weekly/WeeklyIssue";
import { weeklies, weeklyOn, weeklySpan } from "@/lib/weekly";
import Sentences from "@/components/news/Sentences";

const briefings = briefingsJson as Briefing[];
const suppressed = suppressedJson as { date: string }[];
const LONG = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
const IL = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Jerusalem", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
const label = (date: string) => LONG.format(new Date(`${date}T12:00:00Z`));

export function generateStaticParams() {
  return [...weeklies, ...briefings, ...suppressed].map((b) => ({ date: b.date }));
}

export async function generateMetadata({ params }: { params: Promise<{ date: string }> }): Promise<Metadata> {
  const { date } = await params;
  const issue = weeklyOn(date);
  if (issue) {
    const url = `/news/${date}`, images = [{ url: `/api/card/week/${date}`, width: 1200, height: 630, alt: `${issue.title}. ${issue.lede}` }];
    return { title: issue.title, description: issue.lede, alternates: alternates(url), ...(issue.seats && { openGraph: { title: issue.title, description: issue.lede, url, images }, twitter: { card: "summary_large_image", title: issue.title, description: issue.lede, images } }) };
  }
  const b = briefings.find((x) => x.date === date);
  if (!b) return { title: "Briefing", ...(suppressed.some((x) => x.date === date) ? { robots: { index: false } } : {}) };
  return {
    title: `Briefing, ${label(b.date)}`,
    alternates: alternates(`/news/${b.date}`),
    description: b.sentences[0]?.text ?? "The daily briefing on Israel's 2026 election, every sentence sourced.",
  };
}

/** A weekly summary, or a day's briefing from before they replaced it, at its own address. */
export default async function Page({ params }: { params: Promise<{ date: string }> }) {
  const { date } = await params;
  const issue = weeklyOn(date), n = issue ? weeklies.indexOf(issue) : -1;
  if (issue) return (
    <div className="ix nw">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: newsData(date, issue.title, issue.lede) }} />
      <div className="wrap">
        <PageHead title={issue.title} standfirst={issue.lede}><p className="ph-meta">{issue.note ? "A short note" : "The weekly summary"}, {weeklySpan(issue)}</p></PageHead>
        <WeeklyIssue w={issue} />
        <nav className="nw-pager" aria-label="Other summaries">
          {weeklies[n + 1] && <Link href={`/news/${weeklies[n + 1].date}`}>Earlier: {weeklies[n + 1].title}</Link>}
          {weeklies[n - 1] && <Link href={`/news/${weeklies[n - 1].date}`}>Later: {weeklies[n - 1].title}</Link>}
          <Link href="/this-week">This week in the Knesset</Link>
        </nav>
        <EmailSignup lang="en" />
      </div>
    </div>
  );
  const i = briefings.findIndex((x) => x.date === date);
  if (i < 0) {
    if (!suppressed.some((x) => x.date === date)) notFound();
    return (
      <div className="ix nw">
        <div className="wrap">
          <PageHead title={<>Briefing, {label(date)}</>} standfirst={<>{briefingSuppressed("en", label(date))}</>}>
            <p className="ph-meta"><Link href="/this-week#news">The latest news</Link></p>
          </PageHead>
        </div>
      </div>
    );
  }
  const b = briefings[i];
  const newer = briefings[i - 1];
  const older = briefings[i + 1];
  return (
    <div className="ix nw">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: newsData(date, `Briefing, ${label(b.date)}`, b.sentences[0]?.text ?? "", b.generatedAt) }} />
      <div className="wrap">
        <PageHead title={<>Briefing, {label(b.date)}</>} standfirst={<>What changed in Israel&apos;s 2026 election that day, in a few sentences. Each sentence links the report it rests on.</>}>
          <p className="ph-meta">
            {b.evidenceVersion===2?`Article-grounded briefing with independent claim review (${b.model}).`:`Legacy headline-based briefing (${b.model}), not reverified against full articles.`} {IL.format(new Date(b.generatedAt))} Israel time. <Link href="/this-week#news">The latest news</Link>
          </p>
        </PageHead>
        <section className="nw-brief nw-brief-page" aria-label="The briefing">
          <div className="nw-sentences">
            <Sentences b={b} topics level={2} />
          </div>
        </section>
        <nav className="nw-pager" aria-label="Other days">
          {older && <Link href={`/news/${older.date}`}>Earlier: {label(older.date)}</Link>}
          {newer && <Link href={`/news/${newer.date}`}>Later: {label(newer.date)}</Link>}
        </nav>
      </div>
    </div>
  );
}
