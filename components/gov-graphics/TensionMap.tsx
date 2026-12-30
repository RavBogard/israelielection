import { clauseOf, markOf, tensionColumns, tensionRows } from "@/lib/gov-graphics";
import { governmentInOffice as g } from "@/lib/government-in-office";
import { locale, type Lang } from "@/lib/i18n";
import { GOV_GRAPHICS } from "@/lib/i18n/gov-graphics";
import { factionName } from "./names";
import Src from "./Src";
import "./gov-graphics.css";

/**
 * Which side each partner takes in each dispute: a filled square for one side, an open one for the other, a dash where
 * the record shows no clear position. A real table, so it reads in order without the marks and mirrors with the page.
 * `only` draws a single dispute, for that issue's page.
 */
export default function TensionMap({ lang = "en", only, heading = true }: { lang?: Lang; only?: string; heading?: boolean }) {
  const t = GOV_GRAPHICS[lang], tt = t.tensions, n = (x: number) => x.toLocaleString(locale(lang));
  const rows = tensionRows.filter((r) => !only || r.id === only);
  const seats = (id: string) => g.factions.find((f) => f.id === id)?.seats ?? 0;
  const outside = (id: string) => g.factions.find((f) => f.id === id)?.role !== "coalition";
  /** Who takes a side, or no clear one, by name: what phones show in place of the columns. */
  const names = (ids: string[]) => new Intl.ListFormat(locale(lang), { type: "unit", style: "short" }).format(ids.map((id) => factionName(id, lang)));
  const clauses = rows.flatMap((r) => clauseOf(r) ?? []);
  const viaParties = [...new Set(rows.flatMap((r) => r.via ?? []))];
  return (
    <figure className="gg gg-tensions" data-testid="gg-tensions">
      {heading && <figcaption className="gg-h">{tt.title}</figcaption>}
      <table role="table">
        <thead role="rowgroup">
          <tr role="row">
            <th role="columnheader" scope="col" className="gg-corner"><span className="sr-only">{tt.dispute}</span></th>
            {tensionColumns.map((id) => (
              <th role="columnheader" scope="col" key={id} className={outside(id) ? "gg-outside" : undefined}>
                <span className="gg-party">{factionName(id, lang)}</span>
                <b>{n(seats(id))}</b>
              </th>
            ))}
          </tr>
        </thead>
        <tbody role="rowgroup">
          {rows.map((r) => {
            const text = tt.rows[r.id], clause = clauseOf(r), signed = tt.signed[r.id];
            const on = (side: "a" | "b" | null) => tensionColumns.filter((id) => markOf(r, id).side === side);
            return (
              <tr role="row" key={r.id} data-tension={r.id}>
                <th role="rowheader" scope="row">
                  <span className="gg-dispute">{text.title}</span>
                  {r.counts ? <span className="gg-side"><span>{text.count}<b className="gg-who">{tensionColumns.filter((id) => markOf(r, id).count).map((id) => `${factionName(id, lang)} ${n(markOf(r, id).count)}`).join("; ")}</b></span></span> : (
                    <>
                      <span className="gg-side"><i className="gg-mark a" aria-hidden="true" /><span>{text.a}<b className="gg-who">{names(on("a"))}</b></span></span>
                      <span className="gg-side"><i className="gg-mark b" aria-hidden="true" /><span>{text.b}<b className="gg-who">{names(on("b"))}</b></span></span>
                      {on(null).length > 0 && <span className="gg-side gg-who">{names(on(null))}: {tt.none}</span>}
                      {clause && signed && <span className="gg-signed"><b>{tt.signedLabel}: {tt.states[signed.state]}.</b> {signed.text} <small>{(clause.doc === "utj" ? tt.clauseUtj : tt.clause)(clause.number)}</small></span>}
                    </>
                  )}
                </th>
                {tensionColumns.map((id) => {
                  const m = markOf(r, id), side = m.side && text[m.side];
                  return (
                    <td role="cell" key={id} className={outside(id) ? "gg-outside" : undefined}>
                      {r.counts ? <b className={m.count ? "gg-count" : "gg-none"}>{n(m.count)}</b>
                        : side ? <><i className={`gg-mark ${m.side}`} aria-hidden="true" title={`${factionName(id, lang)}: ${side}`} /><span className="sr-only">{side}</span></>
                        : <><span className="gg-none" aria-hidden="true">–</span><span className="sr-only">{tt.none}</span></>}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="fig-note">– {tt.none}. {tt.note} {clauses.length > 0 && tt.machine} {viaParties.map((id) => tt.via(factionName(id, lang), factionName("byachad", lang))).join(" ")}</p>
      <Src list={[...clauses.map((c) => c.source), ...rows.flatMap((r) => r.sources)]} lang={lang} />
    </figure>
  );
}
