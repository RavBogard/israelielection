import Link from "next/link";
import { notFound } from "next/navigation";
import briefingsJson from "@/data/briefings/_index.json";
import suppressedJson from "@/data/briefings/_suppressed.json";
import type { Briefing } from "@/lib/briefing";
import { longDate } from "@/lib/format";
import { editionPath, locale, type Lang } from "@/lib/i18n";
import { briefingCopy, briefingSuppressed } from "@/lib/i18n/briefing";
import WeeklyIssue from "@/components/weekly/WeeklyIssue";
import EmailSignup from "@/components/weekly/EmailSignup";
import { weeklies, weeklyOn } from "@/lib/weekly";
import BriefingEvidence from "./BriefingEvidence";
import "./reference.css";
const briefings = briefingsJson as Briefing[];
const suppressed = suppressedJson as { date: string }[];
export default function BriefingPage({
  lang,
  date,
}: {
  lang: Lang;
  date?: string;
}) {
  const issue = date ? weeklyOn(date) : weeklies[0];
  const t = briefingCopy(lang),
    selected = date ? briefings.find((b) => b.date === date) : briefings[0];
  const missed = date ? (!selected ? suppressed.find((d) => d.date === date) : undefined) : suppressed.find((d) => !briefings[0] || d.date > briefings[0].date);
  if (date && !selected && !missed && !issue) notFound();
  return (
    <div className="wrap article-page reference-page">
      <header className="page-head">
        <h1 className="ph-title">{t.title}</h1>
        <p className="standfirst">{t.intro}</p>
      </header>
      {issue && (
        <section>
          <div lang="en" dir="ltr">
            <h2>{date ? issue.title : <Link href={`${editionPath("/news", lang)}/${issue.date}`}>{issue.title}</Link>}</h2>
            <p className="note">{issue.lede}</p>
          </div>
          <WeeklyIssue w={issue} level={3} />
        </section>
      )}
      <EmailSignup lang={lang} />
      {!issue && missed && <p role="status">{briefingSuppressed(lang, missed.date)}</p>}
      {issue && date ? null : selected ? (
        <>
          <h2>
            <time dateTime={selected.date}>
              {new Date(selected.date + "T12:00:00Z").toLocaleDateString(
                locale(lang),
                { dateStyle: "long", timeZone: "UTC" },
              )}
            </time>
          </h2>
          <BriefingEvidence briefing={selected} lang={lang} />
        </>
      ) : (
        !missed && <p>{t.empty}</p>
      )}
      <details>
      <summary>{t.archive}</summary>
      <ul>
        {briefings
          .filter((b) => b.date !== selected?.date)
          .map((b) => (
            <li key={b.date}>
              <Link href={`${editionPath("/news", lang)}/${b.date}`}>
                {longDate(b.date, lang)}
              </Link>
            </li>
          ))}
      </ul>
      </details>
    </div>
  );
}
