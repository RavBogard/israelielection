import { Fragment } from "react";
import SeatBar from "@/components/SeatBar";
import SeatGrid from "@/components/SeatGrid";
import { MAJORITY } from "@/lib/coalition";
import { houseState } from "@/lib/gov-graphics";
import { governmentInOffice as g, ROLES, seatsOf } from "@/lib/government-in-office";
import { isRtl, locale, type Lang } from "@/lib/i18n";
import { GOV_GRAPHICS } from "@/lib/i18n/gov-graphics";
import { partyColor } from "@/lib/party-colors";
import "@/components/party-stroke.css";
import { factionName } from "./names";
import { factionsByRole as factions, listOf, paint } from "./paint";
import Src from "./Src";
import "./gov-graphics.css";

/** What the seats add up to, in one sentence. */
export function SeatsHeading({ lang }: { lang: Lang }) {
  const t = GOV_GRAPHICS[lang], n = (x: number) => x.toLocaleString(locale(lang)), house = houseState(), names = new Intl.ListFormat(locale(lang), { type: "conjunction" }).format(factions("support").map((f) => factionName(f.id, lang)));
  return <>{house.state === "withSupport" ? t.house.withSupport(n(house.coalition), n(house.support), names, n(MAJORITY)) : t.house[house.state](n(house.coalition), n(MAJORITY))}</>;
}

/** The 120 seats by what each faction does for the government, with the factions listed under their role. */
export default function SeatsByRole({ lang = "en", heading = true }: { lang?: Lang; /** Off where the page's own heading says it. */ heading?: boolean }) {
  const t = GOV_GRAPHICS[lang], n = (x: number) => x.toLocaleString(locale(lang));
  // The role whose seats hold the 61st square: the key explains the line right after it.
  const crosses = ROLES.find((_, i) => ROLES.slice(0, i + 1).reduce((a, r) => a + seatsOf(r), 0) >= MAJORITY);
  return (
    <figure className="gg gg-seats" data-testid="gg-seats">
      {heading && <figcaption className="gg-h"><SeatsHeading lang={lang} /></figcaption>}
      <p className="fig-note gg-under">{t.houseNote}</p>
      <div className="gg-seats-body">
        <SeatGrid lang={lang} rtl={isRtl(lang)} labelRule className="gg-grid"
          title={ROLES.map((r) => `${t.roles[r]}: ${n(seatsOf(r))}`).join("; ")}
          defs={factions("support").map((f) => (
            <linearGradient key={f.id} id={`gg-half-${f.id}`} x1="0" y1="0" x2="1" y2="1"><stop offset=".5" stopColor={partyColor(listOf(f))} /><stop offset=".5" stopColor="var(--sheet)" /></linearGradient>
          ))}
          segments={ROLES.flatMap((r) => factions(r).map((f) => ({ id: f.id, seats: f.seats, color: r === "support" ? `url(#gg-half-${f.id})` : "var(--pc)", label: `${factionName(f.id, lang)}, ${t.roles[r]}`, className: `pstroke gg-${r}`, style: paint(f), mark: n(f.seats) })))} />
        <ul className="gg-roles">
          {ROLES.filter((r) => seatsOf(r) > 0).map((r) => (
            <Fragment key={r}><li>
              <p className="gg-role"><span className={`gg-sw gg-${r}`} aria-hidden="true" /><b>{n(seatsOf(r))}</b> {t.roles[r]}</p>
              <ul className="gg-factions">{factions(r).map((f) => <li key={f.id}><i className={`gg-sw pstroke gg-${r}`} style={paint(f)} aria-hidden="true" /><span>{factionName(f.id, lang)}</span> <b>{n(f.seats)}</b></li>)}</ul>
            </li>
            {r === crosses && <li className="gg-line"><b>{t.houseLine.title(n(MAJORITY))}</b> {t.houseLine.note}</li>}</Fragment>
          ))}
        </ul>
      </div>
      <Src list={[g.vote.source]} lang={lang} />
    </figure>
  );
}

/** The same four roles as one line, for a card, a page head or a list. */
export function RoleBar({ lang = "en", size = "m", legend = true }: { lang?: Lang; size?: "s" | "m" | "l"; legend?: boolean }) {
  const t = GOV_GRAPHICS[lang], n = (x: number) => x.toLocaleString(locale(lang));
  return (
    <div className="gg gg-rolebar">
      <SeatBar size={size} label={ROLES.map((r) => `${t.roles[r]}: ${n(seatsOf(r))}`).join("; ")}
        segments={ROLES.flatMap((r) => factions(r).map((f, i) => ({ key: f.id, seats: f.seats, color: "transparent", className: `pstroke gg-${r}${i ? "" : " gg-first"}`, style: paint(f), title: `${factionName(f.id, lang)}, ${t.roles[r]}` })))} />
      {legend && <ul className="fig-key">{ROLES.map((r) => <li key={r}><span className={`gg-sw gg-${r}`} aria-hidden="true" />{t.roles[r]} <b>{n(seatsOf(r))}</b></li>)}</ul>}
    </div>
  );
}

/** Each role's seats and the factions in it, for a bar that stands alone. */
export function FactionKey({ lang }: { lang: Lang }) {
  const t = GOV_GRAPHICS[lang], n = (x: number) => x.toLocaleString(locale(lang));
  return (
    <div className="gg gg-fkey">
      {ROLES.filter((r) => seatsOf(r) > 0).map((r) => <p key={r}><b>{t.roles[r]} {n(seatsOf(r))}</b> {factions(r).map((f) => <span key={f.id}><i className={`gg-sw pstroke gg-${r}`} style={paint(f)} aria-hidden="true" />{factionName(f.id, lang)} {n(f.seats)}</span>)}</p>)}
    </div>
  );
}
