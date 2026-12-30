import SeatBar from "@/components/SeatBar";
import SeatGrid from "@/components/SeatGrid";
import { MAJORITY } from "@/lib/coalition";
import { houseState } from "@/lib/gov-graphics";
import { governmentInOffice as g, ROLES, seatsOf, type Role } from "@/lib/government-in-office";
import { isRtl, locale, type Lang } from "@/lib/i18n";
import { GOV_GRAPHICS } from "@/lib/i18n/gov-graphics";
import { factionName } from "./names";
import Src from "./Src";
import "./gov-graphics.css";

/** Fills by role: ink and greys, because a coalition is not a bloc. The opposition is an outlined empty square. */
const FILL: Record<Role, string> = { coalition: "var(--ink)", support: "var(--ink-3)", abstained: "var(--line-2)", opposition: "var(--sheet)" };
const factions = (r: Role) => g.factions.filter((f) => f.role === r).sort((a, b) => b.seats - a.seats);

/** The 120 seats by what each faction does for the government, with the factions listed under their role. */
export default function SeatsByRole({ lang = "en", heading = true }: { lang?: Lang; /** Off where the page's own heading says it. */ heading?: boolean }) {
  const t = GOV_GRAPHICS[lang], n = (x: number) => x.toLocaleString(locale(lang));
  const house = houseState(), names = new Intl.ListFormat(locale(lang), { type: "conjunction" }).format(factions("support").map((f) => factionName(f.id, lang)));
  return (
    <figure className="gg gg-seats" data-testid="gg-seats">
      {heading && <figcaption className="gg-h">{house.state === "withSupport" ? t.house.withSupport(n(house.coalition), n(house.support), names, n(MAJORITY)) : t.house[house.state](n(house.coalition), n(MAJORITY))}</figcaption>}
      <div className="gg-seats-body">
        <SeatGrid lang={lang} rtl={isRtl(lang)} labelRule className="gg-grid"
          title={ROLES.map((r) => `${t.roles[r]}: ${n(seatsOf(r))}`).join("; ")}
          segments={ROLES.flatMap((r) => factions(r).map((f) => ({ id: f.id, seats: f.seats, color: FILL[r], label: `${factionName(f.id, lang)}, ${t.roles[r]}`, className: `gg-${r}` })))} />
        <ul className="gg-roles">
          {ROLES.filter((r) => seatsOf(r) > 0).map((r) => (
            <li key={r}>
              <p className="gg-role"><span className={`gg-sw gg-${r}`} aria-hidden="true" /><b>{n(seatsOf(r))}</b> {t.roles[r]}</p>
              <ul className="gg-factions">{factions(r).map((f) => <li key={f.id}><span>{factionName(f.id, lang)}</span> <b>{n(f.seats)}</b></li>)}</ul>
            </li>
          ))}
        </ul>
      </div>
      <p className="fig-note">{t.houseNote}</p>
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
        segments={ROLES.map((r) => ({ key: r, seats: seatsOf(r), color: FILL[r], className: `gg-${r}`, title: t.roles[r] }))} />
      {legend && <ul className="fig-key">{ROLES.map((r) => <li key={r}><span className={`gg-sw gg-${r}`} aria-hidden="true" />{t.roles[r]} <b>{n(seatsOf(r))}</b></li>)}</ul>}
    </div>
  );
}
