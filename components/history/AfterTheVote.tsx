import type { CSSProperties } from "react";
import SourceList from "@/components/SourceList";
import { mediumDate, shortDate } from "@/lib/format";
import type { Lang } from "@/lib/i18n";
import { pageText } from "@/lib/i18n/page-text";
import { daysBetween, recent as r } from "@/lib/timeline-26";
import { stackLanes } from "@/lib/timeline";
import "./after-the-vote.css";

/** Election day to the day the record was checked, on one scale of days: the stages as a bar, numbered events above it, then each event in words. */
export default function AfterTheVote({ lang = "en" }: { lang?: Lang }) {
  const t = pageText(lang);
  const start = r.phases[0].from, end = r.checked, span = daysBetween(start, end);
  const at = (d: string) => daysBetween(start, d) / span;
  const pos = r.events.map((e) => at(e.date));
  const wide = stackLanes(pos, 30 / 1100), narrow = stackLanes(pos, 26 / 330);
  const months = ["2026-11-01", "2026-12-01"];
  const formed = r.phases.find((p) => p.id === "office")!.from;
  return (
    <section className="atv" aria-labelledby="atv-h" data-testid="after-the-vote">
      <h2 id="atv-h">{t("From the vote to a new government")}</h2>
      <p className="atv-lead">{t("It took {0} days from the election to a sworn-in government.", daysBetween(start, formed))}</p>
      <div className="atv-chart" aria-hidden="true" style={{ "--w": Math.max(...wide) + 1, "--n": Math.max(...narrow) + 1 } as CSSProperties}>
        <div className="atv-marks">
          {r.events.map((e, i) => <a key={e.title} href={`#atv-${i + 1}`} tabIndex={-1} title={`${shortDate(e.date, lang)}: ${t(e.title)}`} style={{ insetInlineStart: `${pos[i] * 100}%`, "--lw": wide[i], "--ln": narrow[i] } as CSSProperties} className={e.scrubber ? "main" : undefined}>{i + 1}</a>)}
        </div>
        <div className="atv-phases">
          {r.phases.map((p) => <span key={p.id} className={p.id} style={{ inlineSize: `${(at(p.to ?? end) - at(p.from)) * 100}%` }}>{t(p.label)}</span>)}
        </div>
        <div className="atv-axis">
          <span style={{ insetInlineStart: 0 }}>{shortDate(start, lang)}</span>
          {months.map((m) => <span key={m} style={{ insetInlineStart: `${at(m) * 100}%` }}>{shortDate(m, lang)}</span>)}
          <span className="end">{shortDate(end, lang)}</span>
        </div>
      </div>
      <ol className="atv-phase-key">
        {r.phases.map((p) => <li key={p.id}><i className={p.id} aria-hidden="true" /><b>{t(p.label)}</b> {p.to ? t("{0} to {1}", shortDate(p.from, lang), shortDate(p.to, lang)) : t("{0} to now", shortDate(p.from, lang))}</li>)}
      </ol>
      <ol className="atv-list">
        {r.events.map((e, i) => (
          <li key={e.title} id={`atv-${i + 1}`} className={e.scrubber ? "main" : undefined}>
            <span className="num" aria-hidden="true">{i + 1}</span>
            <div>
              <time dateTime={e.date}>{mediumDate(e.date, lang)}</time>
              <h3>{t(e.title)}</h3>
              <p>{t(e.text)}</p>
              <SourceList list={[e.source]} lang={lang} />
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
