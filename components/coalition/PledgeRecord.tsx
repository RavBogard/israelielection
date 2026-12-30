import { mediumDate } from "@/lib/format";
import { OUTCOME_LABEL, pledgeOutcomes, type OutcomeStatus } from "@/lib/sitting-house";

const ORDER: OutcomeStatus[] = ["broken", "unmet", "tested", "kept"];
/** Every recorded pledge about partners that the government in office has settled or tested, broken ones first. */
export default function PledgeRecord() {
  const rows = Object.entries(pledgeOutcomes).sort(([, a], [, b]) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status));
  return (
    <section className="pledge-record" aria-labelledby="pledge-record-h" data-testid="pledge-record">
      <h2 id="pledge-record-h" className="sec-h">What became of the pledges</h2>
      <ul>
        {rows.map(([id, o]) => (
          <li key={id}>
            <div><span className={`po-tag ${o.status}`}>{OUTCOME_LABEL[o.status]}</span></div>
            <div><b>{o.who}:</b> {o.pledge}</div>
            <div>{o.text} <span className="fig-src">{o.sources.map((s, i) => <span key={s.url}>{i > 0 && "; "}<a href={s.url}>{s.name}</a>{s.date && `, ${mediumDate(s.date)}`}</span>)}</span></div>
          </li>
        ))}
      </ul>
    </section>
  );
}
