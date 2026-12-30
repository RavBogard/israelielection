import { mediumDate, shortDate } from "@/lib/format";
import { SourceItems } from "@/components/SourceList";
import type { Lang } from "@/lib/i18n";
import { pageText } from "@/lib/i18n/page-text";
import { endings, lawPassed, pathDates, type PathNodeId } from "@/lib/government-endings";
import "./end-path.css";

/** Reading order, which is also the phone's order. Once the law has passed, the steps before the final votes drop out. */
const ORDER: PathNodeId[] = lawPassed ? ["open", "budget", "on", "end"] : ["now", "law", "lift", "open", "budget", "on", "end"];
/** Arrows, one class each (end-path.css), all the same weight. */
const WIRES: [string, string?][] = [...(lawPassed ? [] : [["now-law"], ["law-open", "Yes"], ["law-lift", "No"], ["lift-open", "Yes"], ["lift-end", "No"]] as [string, string?][]), ["open-budget"], ["budget-on", "Yes"], ["budget-end", "No"]];

/** What has to happen for the government to reach summer, as conditions and dates. No odds, and no order or weight that hints at any. */
export default function EndPath({ lang = "en" }: { lang?: Lang }) {
  const p = endings.path, t = pageText(lang);
  const fill = (s: string) => Object.entries(pathDates).reduce((x, [k, v]) => x.replaceAll(`{${k}}`, shortDate(v, lang)), t(s));
  return (
    <figure className="ep" data-testid="end-path" aria-labelledby="ep-h">
      <h2 id="ep-h">{fill(p.title)}</h2>
      <p className="ep-lead">{t(p.lead)}</p>
      <div className={`ep-map${lawPassed ? " short" : ""}`}>
        <ol>
          {ORDER.map((id) => {
            const n = p.nodes[id];
            return <li key={id} className={`ep-n ${id}`}><b>{fill(n.title)}</b><span>{fill(n.sub)}</span>{n.go && <em>{fill(n.go)}</em>}</li>;
          })}
        </ol>
        {WIRES.map(([w, label]) => <i key={w} className={`ep-w ${w}`} aria-hidden="true">{label && <span>{t(label)}</span>}</i>)}
      </div>
      <h3>{t(p.anyTitle)}</h3>
      <ul className="ep-any">{p.any.map((x) => <li key={x.lead}><b>{t(x.lead)}</b> {t(x.text)}</li>)}</ul>
      {!lawPassed && <details><summary>{t("Could the partners open the votes without the law?")}</summary><p>{t(p.note)}</p></details>}
      <p className="fig-src">{t("Checked {0}.", mediumDate(endings.checked, lang))} <SourceItems list={p.sources} lang={lang} /></p>
    </figure>
  );
}
