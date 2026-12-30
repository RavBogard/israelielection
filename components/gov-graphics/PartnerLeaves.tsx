import Link from "next/link";
import { MAJORITY } from "@/lib/coalition";
import { withoutPartner } from "@/lib/sitting-house";
import { partnerLoss, rebels } from "@/lib/gov-graphics";
import { governmentInOffice as g } from "@/lib/government-in-office";
import { locale, type Lang } from "@/lib/i18n";
import { GOV_GRAPHICS } from "@/lib/i18n/gov-graphics";
import "@/components/party-stroke.css";
import { factionName } from "./names";
import { factionsByRole, paint } from "./paint";
import Src from "./Src";
import "./gov-graphics.css";

/**
 * The seats left if one of the government's partners goes, one row each against the 61 line. The partner that leaves is
 * drawn as an empty dashed block at the end of its row. Rows run by size, which says nothing about who may leave.
 */
export default function PartnerLeaves({ lang = "en", heading = true }: { lang?: Lang; heading?: boolean }) {
  const t = GOV_GRAPHICS[lang].leaves, n = (x: number) => x.toLocaleString(locale(lang));
  const loss = partnerLoss(), scale = Math.max(loss.total, MAJORITY) + 2;
  const all = [...factionsByRole("coalition"), ...factionsByRole("support")];
  const w = (seats: number) => `${(seats / scale) * 100}%`;
  const rows = [{ id: null as string | null, left: loss.total, short: loss.short }, ...loss.rows];
  const dates = [g.vote.source, ...g.factionsSources];
  return (
    <figure className="gg gg-leaves" data-testid="gg-leaves">
      {heading && <figcaption className="gg-h">{loss.rows.every((r) => r.short > 0) ? t.allShort(n(MAJORITY)) : t.title}</figcaption>}
      <ol>
        {rows.map((r) => {
          const gone = all.find((f) => f.id === r.id);
          return (
            <li key={r.id ?? "today"} className={r.id ? undefined : "gg-now-row"}>
              <span className="gg-lab">{!r.id ? t.today : t.try ? <Link href={withoutPartner(r.id)} title={t.try}>{t.without(factionName(r.id, lang))}</Link> : t.without(factionName(r.id, lang))}</span>
              <span className="gg-lv" aria-hidden="true">
                {all.filter((f) => f.id !== r.id).map((f) => <span key={f.id} className={`gg-lv-seg pstroke gg-${f.role}`} style={{ ...paint(f), inlineSize: w(f.seats) }} title={factionName(f.id, lang)} />)}
                {gone && <span className="gg-lv-seg pstroke gg-gone" style={{ ...paint(gone), inlineSize: w(gone.seats) }} />}
                <i className="gg-lv-maj" style={{ insetInlineStart: w(MAJORITY) }}>{!r.id && <b>{n(MAJORITY)}</b>}</i>
              </span>
              <span className="gg-lv-n"><b>{n(r.left)}</b> <small>{r.short ? t.short(r.short, n(r.short)) : t.enough}</small></span>
            </li>
          );
        })}
      </ol>
      <ul className="fig-key gg-lv-key" aria-hidden="true">{all.map((f) => <li key={f.id}><i className={`gg-sw pstroke gg-${f.role}`} style={paint(f)} />{factionName(f.id, lang)} <b>{n(f.seats)}</b></li>)}</ul>
      <p className="fig-note">{t.note(n(rebels))}</p>
      <Src list={dates} lang={lang} />
    </figure>
  );
}
