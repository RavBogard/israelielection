import Link from "next/link";
import SeatGrid from "@/components/SeatGrid";
import NowSeats, { NowSeatsKey } from "@/components/NowSeats";
import { MAJORITY } from "@/lib/coalition";
import { blocs, parties } from "@/lib/data";
import { finalResult as f, otherVotes, votersOf, votesWithoutSeats } from "@/lib/final-result";
import { longDate, mediumDate } from "@/lib/format";
import { isRtl, locale, type Lang } from "@/lib/i18n";
import { FINAL } from "@/lib/i18n/final-result";
import { NOW_SEATS } from "@/lib/i18n/now-seats";
import resultsText from "@/lib/i18n/results";
import { partyColor } from "@/lib/party-colors";
import { BLOC_ORDER, BLOC_SEAT_ORDER } from "@/lib/polls";
import { resultsConfig as cfg } from "@/lib/results-live";
import { blocName, configText, listName, T } from "./names";
import { edHref } from "./rich";
import "./final-result.css";

export function finalStandfirst(lang: Lang) {
  const n = (x: number) => x.toLocaleString(locale(lang));
  return FINAL[lang].standfirst({ election: longDate(f.election, lang), certified: longDate(f.certified, lang), yes: n(f.approval.for), no: n(f.approval.against), abstained: n(f.approval.abstained) });
}

/** The final result: the 120 seats by bloc, the turnout, and every list's votes, share and seats. */
export default function FinalResult({ lang }: { lang: Lang }) {
  const t = FINAL[lang], b = resultsText[lang].board, loc = locale(lang);
  const n = (x: number) => x.toLocaleString(loc), pct = (x: number, d: number) => x.toLocaleString(loc, { style: "percent", minimumFractionDigits: d, maximumFractionDigits: d });
  const party = new Map(parties.map((p) => [p.id, p]));
  const blocRows = blocs.map((x) => ({ id: x.id, name: blocName(x, lang), seats: f.lists.filter((l) => party.get(l.id)?.bloc === x.id).reduce((a, l) => a + l.seats, 0) })).filter((x) => x.seats > 0);
  const inOrder = (order: readonly string[]) => [...blocRows].sort((x, y) => order.indexOf(x.id) - order.indexOf(y.id));
  const legend = inOrder(BLOC_ORDER);
  const other = otherVotes();
  return (
    <div data-testid="final-result">
      <section className="rs-count" aria-label={t.aria(legend.map((x) => `${x.name.text} ${n(x.seats)}`).join(", "))}>
        <div className="rs-grid">
          <SeatGrid segments={inOrder(BLOC_SEAT_ORDER).map((x) => ({ id: x.id, seats: x.seats, color: `var(--b-${x.id})`, label: x.name.text }))} labelRule rtl={isRtl(lang)} title={b.gridTitle(false, MAJORITY)} />
        </div>
        <div>
          <ul className="rs-legend">
            {legend.map((x) => <li key={x.id}><span className="sw" style={{ background: `var(--b-${x.id})` }} /><T v={x.name} lang={lang} /> <b>{n(x.seats)}</b></li>)}
          </ul>
          <dl className="fr-totals">
            <div><dt>{t.turnout}</dt><dd>{pct(votersOf() / f.eligible, 1)}</dd></div>
            <div><dt>{t.eligible}</dt><dd>{n(f.eligible)}</dd></div>
            <div><dt>{t.voted}</dt><dd>{n(votersOf())}</dd></div>
            <div><dt>{t.valid}</dt><dd>{n(f.valid)}</dd></div>
            <div><dt>{t.invalid}</dt><dd>{n(f.invalid)}</dd></div>
            <div><dt>{t.noSeat}</dt><dd>{n(votesWithoutSeats())} ({pct(votesWithoutSeats() / f.valid, 1)})</dd></div>
          </dl>
        </div>
      </section>
      <p className="note fr-since">{t.since} <Link href={edHref("/government", lang)}>{t.now}</Link></p>

      <h2 className="sec-h">{b.byList}</h2>
      <div className="table-scroll">
        <table className="data-table fr-table">
          <thead>
            <tr><th scope="col">{b.th.list}</th><th scope="col" className="num">{b.th.seats}</th><th scope="col">{NOW_SEATS[lang].col}</th><th scope="col" className="num">{b.th.votes}</th><th scope="col" className="num">{b.th.share}</th></tr>
          </thead>
          <tbody>
            {f.lists.map((l) => (
              <tr key={l.id}>
                <th scope="row"><span className="sw" style={{ background: partyColor(l.id) }} aria-hidden="true" /><Link href={edHref(`/parties/${l.id}`, lang)}><T v={listName(party.get(l.id)!, lang)} lang={lang} /></Link></th>
                <td className={`num${l.seats ? " fr-seats" : " below"}`}>{l.seats ? n(l.seats) : b.below}</td>
                <td><NowSeats id={l.id} lang={lang} bare /></td>
                <td className="num">{n(l.votes)}</td>
                <td className="num">{pct(l.votes / f.valid, 2)}</td>
              </tr>
            ))}
            <tr><th scope="row">{b.others(null)}</th><td className="num below">{b.below}</td><td /><td className="num">{n(other)}</td><td className="num">{pct(other / f.valid, 2)}</td></tr>
          </tbody>
        </table>
      </div>
      <NowSeatsKey lang={lang} />
      <p className="fig-src">
        {t.source}<a href={cfg.source.url}><T v={configText(cfg, "source.label", lang)} lang={lang} /></a>; <a href={f.approval.source.url} hrefLang={lang === "en" ? undefined : "en"}>{f.approval.source.name}</a>, {mediumDate(f.approval.source.date, lang)}
      </p>
    </div>
  );
}
