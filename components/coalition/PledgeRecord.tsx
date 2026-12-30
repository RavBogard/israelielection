import { mediumDate } from "@/lib/format";
import type { Lang } from "@/lib/i18n";
import { textFrom, type PageDict } from "@/lib/i18n/page-text-client";
import { outcomeLabel, pledgeOutcomes, type OutcomeStatus } from "@/lib/sitting-house";

const ORDER: OutcomeStatus[] = ["dropped", "kept"];
/** Every recorded pledge about partners that the government in office has settled or tested, dropped ones first. */
export default function PledgeRecord({ dict, lang }: { dict: PageDict; lang: Lang }) {
  const t = textFrom(dict);
  const rows = Object.entries(pledgeOutcomes).sort(([, a], [, b]) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status));
  return (
    <section className="pledge-record" aria-labelledby="pledge-record-h" data-testid="pledge-record">
      <h2 id="pledge-record-h" className="sec-h">{t("What became of the pledges")}</h2>
      <ul>
        {rows.map(([id, o]) => (
          <li key={id}>
            <div><span className={`po-tag ${o.status}`}>{t(outcomeLabel(o))}</span></div>
            <div><b>{t(o.who)}:</b> {t(o.pledge)}</div>
            <div>{t(o.text)} <span className="fig-src">{o.sources.map((s, i) => <span key={s.url}>{i > 0 && "; "}<a href={s.url}><bdi>{t(s.name)}</bdi></a>{s.date && `, ${mediumDate(s.date, lang)}`}</span>)}</span></div>
          </li>
        ))}
      </ul>
    </section>
  );
}
