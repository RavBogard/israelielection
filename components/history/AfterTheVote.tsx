import type { CSSProperties } from "react";
import { mediumDate, shortDate } from "@/lib/format";
import { daysBetween, recent as r } from "@/lib/timeline-26";
import { stackLanes } from "@/lib/timeline";
import "./after-the-vote.css";

/** Election day to the day the record was checked, on one scale of days: the stages as a bar, numbered events above it, then each event in words. */
export default function AfterTheVote() {
  const start = r.phases[0].from, end = r.checked, span = daysBetween(start, end);
  const at = (d: string) => daysBetween(start, d) / span;
  const pos = r.events.map((e) => at(e.date));
  const wide = stackLanes(pos, 30 / 1100), narrow = stackLanes(pos, 26 / 330);
  const months = ["2026-11-01", "2026-12-01"];
  const formed = r.phases.find((p) => p.id === "office")!.from;
  return (
    <section className="atv" aria-labelledby="atv-h" data-testid="after-the-vote">
      <h2 id="atv-h">From the vote to a new government</h2>
      <p className="atv-lead">It took {daysBetween(start, formed)} days from the election to a sworn-in government.</p>
      <div className="atv-chart" aria-hidden="true" style={{ "--w": Math.max(...wide) + 1, "--n": Math.max(...narrow) + 1 } as CSSProperties}>
        <div className="atv-marks">
          {r.events.map((e, i) => <a key={e.title} href={`#atv-${i + 1}`} tabIndex={-1} title={`${shortDate(e.date)}: ${e.title}`} style={{ insetInlineStart: `${pos[i] * 100}%`, "--lw": wide[i], "--ln": narrow[i] } as CSSProperties} className={e.scrubber ? "main" : undefined}>{i + 1}</a>)}
        </div>
        <div className="atv-phases">
          {r.phases.map((p) => <span key={p.id} className={p.id} style={{ inlineSize: `${(at(p.to ?? end) - at(p.from)) * 100}%` }}>{p.label}</span>)}
        </div>
        <div className="atv-axis">
          <span style={{ insetInlineStart: 0 }}>{shortDate(start)}</span>
          {months.map((m) => <span key={m} style={{ insetInlineStart: `${at(m) * 100}%` }}>{shortDate(m)}</span>)}
          <span className="end">{shortDate(end)}</span>
        </div>
      </div>
      <ol className="atv-phase-key">
        {r.phases.map((p) => <li key={p.id}><i className={p.id} aria-hidden="true" /><b>{p.label}</b> {shortDate(p.from)} to {p.to ? shortDate(p.to) : "now"}</li>)}
      </ol>
      <ol className="atv-list">
        {r.events.map((e, i) => (
          <li key={e.title} id={`atv-${i + 1}`} className={e.scrubber ? "main" : undefined}>
            <span className="num" aria-hidden="true">{i + 1}</span>
            <div>
              <time dateTime={e.date}>{mediumDate(e.date)}</time>
              <h3>{e.title}</h3>
              <p>{e.text}</p>
              <p className="fig-src"><a href={e.source.url}>{e.source.name}</a>{e.source.date && <>, {mediumDate(e.source.date)}</>}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
