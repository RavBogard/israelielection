import Link from "next/link";
import type { ReactNode } from "react";
import briefingsJson from "@/data/briefings/_index.json";
import { longDate } from "@/lib/format";
import { editionPath, type Lang } from "@/lib/i18n";
import { briefingCopy } from "@/lib/i18n/briefing";
import { weeklies } from "@/lib/weekly";

const briefings = briefingsJson as { date: string }[];

/** The news on the week's page: the latest weekly edition, the headlines the English page passes in, and everything earlier by date. */
export default function WeekNews({ lang, children }: { lang: Lang; children?: ReactNode }) {
  const t = briefingCopy(lang), [issue, ...earlier] = weeklies, to = (date: string) => editionPath(`/news/${date}`, lang)!;
  return (
    <section id="news" aria-labelledby="tw-news">
      <h2 id="tw-news" className="sec-h">{t.title}</h2>
      {issue && (
        <div className="tw-issue" lang="en" dir="ltr">
          <h3 className="sec-h3"><Link href={to(issue.date)}>{issue.title}</Link></h3>
          <p>{issue.lede}</p>
        </div>
      )}
      {children}
      <details className="tw-archive">
        <summary>{t.archive}</summary>
        <ul>
          {earlier.map((w) => <li key={w.date}><Link href={to(w.date)}><span lang="en" dir="ltr">{w.title}</span>, {longDate(w.date, lang)}</Link></li>)}
          {briefings.map((b) => <li key={b.date}><Link href={to(b.date)}>{longDate(b.date, lang)}</Link></li>)}
        </ul>
      </details>
    </section>
  );
}
