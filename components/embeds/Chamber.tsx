import type { ReactNode } from "react";
import { factionName } from "@/components/gov-graphics/names";
import { governmentInOffice as g, ROLES } from "@/lib/government-in-office";
import { ORDER } from "@/lib/hall/colors";
import { horseshoe } from "@/lib/hall/horseshoe";
import type { Lang } from "@/lib/i18n";
import { sitting } from "@/lib/knesset";
import { nameIn } from "@/lib/knesset-people";
import { PersonAt, type Look } from "./Person";

const W = 340, top = 6, TALL = 238, LOW = 196;
const drawn = { [TALL]: horseshoe(W, TALL), [LOW]: horseshoe(W, LOW) };
const ROLE = new Map(g.factions.map((f) => [f.id, f.role]));
/** Who sits where in the drawing: the coalition from the right, then its outside support, then the rest, as in the 120 seats on the home page. */
const HOUSE = [...sitting].sort((a, b) => ROLES.indexOf(ROLE.get(a.faction)!) - ROLES.indexOf(ROLE.get(b.faction)!) || ORDER.indexOf(a.faction) - ORDER.indexOf(b.faction));
const LOOK = { coalition: "solid", support: "half", abstained: "soft", opposition: "soft" } as const;

/** Today's 120 members in the horseshoe, with a line at the 61st. `only` lights one party and dims the rest. */
export default function Chamber({ lang, only, label, children }: { lang: Lang; only?: string; label: string; /** What stands in the middle. Left out, the drawing is lower. */ children?: ReactNode }) {
  const H = children ? TALL : LOW, { places, size, inner } = drawn[H];
  return (
    <div className="ch">
      <svg viewBox={`0 ${-top} ${W} ${H + top}`} role="img" aria-label={label}>
        {HOUSE.map((m, i) => <PersonAt key={m.id} party={m.faction} look={(only ? (m.faction === only ? "solid" : "ghost") : LOOK[ROLE.get(m.faction)!]) as Look} x={places[i].x} y={places[i].y} size={size * 1.08} title={`${nameIn(m, lang).text}, ${factionName(m.faction, lang)}`} />)}
        <line className="ch-line" x1={W / 2} x2={W / 2} y1={-top + 1} y2={inner + size * .7} />
        <text className="ch-61" x={W / 2} y={inner + size * .7 + 14}>61</text>
      </svg>
      {children && <div className="ch-mid">{children}</div>}
    </div>
  );
}
