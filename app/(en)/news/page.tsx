import type { Metadata } from "next";
import { alternates } from "@/lib/canonical";
import Link from "next/link";
import briefingsJson from "@/data/briefings/_index.json";
import "@/components/interactives.css";
import "@/components/news.css";
import type { Briefing } from "@/lib/briefing";
import { longDate } from "@/lib/format";
import { FEEDS, fetchNews } from "@/lib/news";
import { electionVocabulary, groupNews, splitHeadlines, type NewsGroup } from "@/lib/news-grouping";
import { parties } from "@/lib/data";
import NewsBlocs from "./NewsBlocs";
import Sentences from "./Sentences";
import { AccessLabels, paywalledOutlets } from "./access";
import PageHead from "@/components/PageHead";
import EmailSignup from "@/components/weekly/EmailSignup";
import WeeklyIssue from "@/components/weekly/WeeklyIssue";
import { weeklies, weeklySpan } from "@/lib/weekly";

export const metadata: Metadata = {
  title: "News",
  description: "What changed in Israel's government and Knesset this week, with a source for each item, and the latest headlines from English-language outlets.",
  alternates: alternates("/news"),
};

// Headlines refresh every 15 minutes (plan).
export const revalidate = 900;

const briefings = briefingsJson as Briefing[];

const IL = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Jerusalem", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

const vocabulary = electionVocabulary(parties);

function Headlines({ groups }: { groups: NewsGroup[] }) {
  return (
    <ol className="nw-list">
      {groups.map(({item:it,sources,basis}) => (
        <li key={`${it.url}-${it.published}`}>
          <span className="nw-meta">
            <b>{it.outlet}</b>
            <time dateTime={it.published}>{IL.format(new Date(it.published))}</time>
            <AccessLabels url={it.url} />
          </span>
          <div className="nw-body">
          <a href={it.url} target="_blank" rel="noopener" className="nw-title">
            {it.title}
          </a>
          {it.summary && <span className="nw-sum">{it.summary}</span>}
          {sources.length > 1 && <details className="nw-group"><summary>{sources.length} source links, grouped by {basis === "same-url" ? "article URL" : basis === "same-title" ? "identical title" : "URL / identical title"}</summary><ul>{sources.map((s,i)=><li key={`${s.url}-${i}`}><a href={s.url} target="_blank" rel="noopener">{s.outlet}: {s.title}</a>, <time dateTime={s.published}>{IL.format(new Date(s.published))}</time><AccessLabels url={s.url} /></li>)}</ul></details>}
          </div>
        </li>
      ))}
    </ol>
  );
}

export default async function Page() {
  const news = await fetchNews({ sinceHours: 72, revalidate });
  const grouped = groupNews(news.items);
  const { election, other } = splitHeadlines(grouped.slice(0, 120), vocabulary);
  const latest = briefings[0];
  const issue = weeklies[0];
  const outlets = [...new Set(FEEDS.map((f) => f.outlet))];
  const shown = [...election, ...other].flatMap((g) => [g.item, ...g.sources]);
  const paywalled = paywalledOutlets([...shown, ...(issue ? [] : (latest?.sentences.flatMap((s) => s.sources) ?? []))]);
  return (
    <div className="ix nw">
      <div className="wrap">
        <PageHead title="News" standfirst={<>
            What changed in Israeli politics this week, then the latest headlines from {outlets.length} English-language outlets.
          </>}>
          <p className="ph-meta">{outlets.join(", ")}.</p>
        </PageHead>

        <NewsBlocs />

        <div className="nw-layout">
          <section className="nw-brief" id={issue ? undefined : latest?.date} aria-labelledby="brief-h">
            {issue ? (
              <>
                <p className="lbl">{issue.note ? "A short note" : "The weekly summary"}, {weeklySpan(issue)}</p>
                <h2 id="brief-h"><Link href={`/news/${issue.date}`}>{issue.title}</Link></h2>
                <p className="note">{issue.lede}</p>
                <WeeklyIssue w={issue} level={3} />
              </>
            ) : latest && (
              <>
                <p className="lbl">The last daily briefing</p>
                <h2 id="brief-h">{longDate(latest.date)}</h2>
                <p className="note">A weekly summary is taking the place of the daily briefing. The first one will appear here.</p>
                <div className="nw-sentences">
                  <Sentences b={latest} topics />
                </div>
                <p className="fig-src">{latest.evidenceVersion === 2 ? `Written by ${latest.model} from captured article bodies, with independent claim review.` : `Written by ${latest.model} from headlines and summaries, not verified against full articles.`}</p>
              </>
            )}
            {weeklies.length > 1 && (
              <details className="nw-archive" open>
                <summary>Earlier summaries</summary>
                <ul>{weeklies.slice(1, 13).map((w) => <li key={w.date}><Link href={`/news/${w.date}`}>{w.title}</Link>, {longDate(w.date)}</li>)}</ul>
              </details>
            )}
            {briefings.length > 0 && (
              <details className="nw-archive">
                <summary>The daily briefings, up to {longDate(briefings[0].date)}</summary>
                <ul>{briefings.map((b) => <li key={b.date}><Link href={`/news/${b.date}`}>{longDate(b.date)}</Link></li>)}</ul>
              </details>
            )}
          </section>

          <section aria-labelledby="head-h">
            <h2 id="head-h" className="nw-h">Latest headlines</h2>
            <p className="fig-src">
              Last 72 hours, newest first, up to 120 headline groups. Exact article URLs or identical long titles within 36 hours are grouped; similar reporting stays separate. Every grouped source link is retained. Times are Israel time. Refreshed every 15 minutes; last fetched {IL.format(new Date(news.fetchedAt))}.
              {news.indexed.length > 0 && ` ${news.indexed.join(" and ")} via Bing News, because ${news.indexed.length > 1 ? "their own feeds block" : "its own feed blocks"} our server.`}
              {news.failed.length > 0 && ` Not reachable on this refresh: ${news.failed.join(", ")}.`}
            </p>
            <Headlines groups={election} />
            {other.length > 0 && (
              <details className="nw-other">
                <summary>Other Israel news ({other.length})</summary>
                <p className="fig-src">Headlines that name no party, leader or election term.</p>
                <Headlines groups={other} />
              </details>
            )}
            {grouped.length === 0 && <p>No headlines were retrieved for this window. Feed failures above describe source access; this is not evidence that no news occurred.</p>}
            <p className="fig-src">{paywalled.length > 0 && `Some ${paywalled.join(" and ")} links may require a subscription. `}Language labels use known publisher paths. Subscription notes cover only known premium patterns; an outlet not named may still charge.</p>
          </section>
        </div>
        <EmailSignup lang="en" />
      </div>
    </div>
  );
}
