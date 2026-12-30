import SeatBar from "@/components/SeatBar";
import { MAJORITY } from "@/lib/coalition";
import { partnerLoss } from "@/lib/gov-graphics";
import { governmentInOffice as g, ROLES } from "@/lib/government-in-office";
import { locale, type Lang } from "@/lib/i18n";
import { GOV_GRAPHICS } from "@/lib/i18n/gov-graphics";
import "@/components/party-stroke.css";
import { factionName } from "./names";
import { factionsByRole, listOf, paint } from "./paint";
import Src from "./Src";
import "./gov-graphics.css";

/** The factions a list became, largest first. Empty for a list outside the Knesset. */
export const factionsOfList = (party: string) => g.factions.filter((f) => listOf(f) === party).sort((a, b) => b.seats - a.seats);

/**
 * One list's place in today's Knesset: the 120 seats on one bar, only its own in colour, government on the start side of
 * the 61 line. For a partner it adds the votes left without it. Nothing is drawn for a list with no seats.
 */
export default function PartyInHouse({ party, lang = "en" }: { party: string; lang?: Lang }) {
  const own = factionsOfList(party), t = GOV_GRAPHICS[lang], n = (x: number) => x.toLocaleString(locale(lang));
  if (!own.length) return null;
  const loss = partnerLoss(), ids = new Set(own.map((f) => f.id));
  return (
    <figure className="gg gg-inhouse" data-testid="gg-inhouse">
      <SeatBar size="l" label={own.map((f) => `${factionName(f.id, lang)}: ${n(f.seats)}, ${t.roles[f.role]}`).join("; ")}
        segments={ROLES.flatMap((r) => factionsByRole(r).map((f) => {
          const mine = ids.has(f.id);
          return { key: f.id, seats: f.seats, color: mine ? "transparent" : "var(--cell)", className: mine ? `pstroke gg-${r}` : "gg-other", style: mine ? paint(f) : undefined, title: `${factionName(f.id, lang)} ${n(f.seats)}, ${t.roles[r]}` };
        }))} />
      <ul className="gg-inhouse-l">
        {own.map((f) => {
          const without = loss.rows.find((r) => r.id === f.id);
          return (
            <li key={f.id}>
              <i className={`gg-sw pstroke gg-${f.role}`} style={paint(f)} aria-hidden="true" />{factionName(f.id, lang)} <b>{n(f.seats)}</b> <small>{t.roles[f.role]}</small>
              {without && <span>{t.leaves.without(factionName(f.id, lang))} <b>{n(without.left)}</b> <small>{without.short ? t.leaves.short(without.short, n(without.short)) : t.leaves.enough}</small></span>}
            </li>
          );
        })}
      </ul>
      <p className="fig-note">{t.houseLine.title(n(MAJORITY))}</p>
      <Src list={g.factionsSources} lang={lang} />
    </figure>
  );
}
