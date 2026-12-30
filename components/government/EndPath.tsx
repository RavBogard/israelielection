import { mediumDate, shortDate } from "@/lib/format";
import { endings, lawPassed, pathDates, type PathNodeId } from "@/lib/government-endings";
import "./end-path.css";

const dates = Object.fromEntries(Object.entries(pathDates).map(([k, v]) => [`{${k}}`, shortDate(v)]));
const fill = (s: string) => Object.entries(dates).reduce((t, [k, v]) => t.replaceAll(k, v), s);
/** Reading order, which is also the phone's order. Once the law has passed, the steps before the final votes drop out. */
const ORDER: PathNodeId[] = lawPassed ? ["open", "budget", "on", "end"] : ["now", "law", "lift", "open", "budget", "on", "end"];
/** Arrows, one class each (end-path.css), all the same weight. */
const WIRES: [string, string?][] = [...(lawPassed ? [] : [["now-law"], ["law-open", "Yes"], ["law-lift", "No"], ["lift-open", "Yes"], ["lift-end", "No"]] as [string, string?][]), ["open-budget"], ["budget-on", "Yes"], ["budget-end", "No"]];

/** What has to happen for the government to reach summer, as conditions and dates. No odds, and no order or weight that hints at any. */
export default function EndPath() {
  const p = endings.path;
  return (
    <figure className="ep" data-testid="end-path" aria-labelledby="ep-h">
      <h2 id="ep-h">{fill(p.title)}</h2>
      <p className="ep-lead">{p.lead}</p>
      <div className={`ep-map${lawPassed ? " short" : ""}`}>
        <ol>
          {ORDER.map((id) => {
            const n = p.nodes[id];
            return <li key={id} className={`ep-n ${id}`}><b>{fill(n.title)}</b><span>{fill(n.sub)}</span>{n.go && <em>{fill(n.go)}</em>}</li>;
          })}
        </ol>
        {WIRES.map(([w, label]) => <i key={w} className={`ep-w ${w}`} aria-hidden="true">{label && <span>{label}</span>}</i>)}
      </div>
      <h3>{p.anyTitle}</h3>
      <ul className="ep-any">{p.any.map((x) => <li key={x.lead}><b>{x.lead}</b> {x.text}</li>)}</ul>
      {!lawPassed && <details><summary>Could the partners open the votes without the law?</summary><p>{p.note}</p></details>}
      <p className="fig-src">Checked {mediumDate(endings.checked)}. {p.sources.map((s, i) => <span key={s.url}>{i > 0 && "; "}<a href={s.url}>{s.name}</a>{s.date && <>, {mediumDate(s.date)}</>}</span>)}</p>
    </figure>
  );
}
