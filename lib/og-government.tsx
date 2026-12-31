import { ImageResponse } from "next/og";
import { COLS, MAJORITY, ROWS, TOTAL } from "@/components/SeatGrid";
import { factionsByRole, listOf } from "@/components/gov-graphics/paint";
import { longDate } from "./format";
import { governmentInOffice as g, ROLES, seatsOf, type Role } from "./government-in-office";
import { GOV_GRAPHICS } from "./i18n/gov-graphics";
import { personName } from "./i18n/standing-home";
import { G, INK, INK3, LINE, OgNameplate, PAPER, TEXT, ogFonts } from "./og";
import { visualOrder } from "./og-rtl";
import { partyColor, partyStroke } from "./party-colors";

const { S, P } = G;
const WORDS = {
  en: { head: (pm: string, c: number) => [pm, "governs with", `${c} of ${TOTAL} seats`], checked: (d: string) => `Seats checked ${d}` },
  he: { head: (pm: string, c: number) => [pm, `מושל עם ${c}`, `מתוך ${TOTAL} מנדטים`], checked: (d: string) => `נבדק ב־${d}` },
};

/** One seat, as plain shapes because Satori draws no components inside an SVG: the party's colour, and how full it is says its role, as on the site (components/gov-graphics). */
function seat(key: number, x: number, y: number, role: Role, list: string) {
  const c = partyColor(list), edge = partyStroke(list, "light"), box = { x: x + 1.5, y: y + 1.5, width: S - 3, height: S - 3, stroke: edge, strokeWidth: 3 };
  if (role === "coalition") return [<rect key={key} x={x} y={y} width={S} height={S} fill={c} />];
  if (role === "support") return [<rect key={key} {...box} fill={PAPER} />, <path key={`${key}h`} d={`M${x} ${y}H${x + S}L${x} ${y + S}Z`} fill={c} />];
  return [<rect key={key} {...box} fill={role === "abstained" ? c : PAPER} fillOpacity={role === "abstained" ? 0.32 : 1} />];
}

/** The share card while the hand-checked government is in office: its 120 seats by party and role. Hebrew is mirrored and put in visual order by hand, because Satori cannot lay it out. */
export async function governmentCard(lang: "en" | "he", size: { width: number; height: number }, headers?: Record<string, string>) {
  const he = lang === "he", t = WORDS[lang], roles = GOV_GRAPHICS[lang].roles, say = (s: string) => (he ? visualOrder(s) : s), align = he ? "flex-end" : "flex-start";
  const seats = ROLES.flatMap((role) => factionsByRole(role).flatMap((f) => Array.from({ length: f.seats }, () => ({ role, list: listOf(f) }))));
  const W = COLS * P - 6, H = ROWS * P - 6, ruleY = 5 * P - 3, sans = he ? "Frank Ruhl Libre" : "Public Sans";
  const text = (
    <div key="text" style={{ display: "flex", flexDirection: "column", width: 480, flexShrink: 0 }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: align, fontSize: 62, fontWeight: 700, lineHeight: 1 }}>
        {t.head(personName(g.pm, lang), seatsOf("coalition")).map((line) => <div key={line} style={{ display: "flex", whiteSpace: "nowrap" }}>{say(line)}</div>)}
      </div>
      <div style={{ display: "flex", flexDirection: "column", marginTop: 32, borderTop: `1px solid ${LINE}` }}>
        {ROLES.map((r) => (
          <div key={r} style={{ display: "flex", flexDirection: he ? "row-reverse" : "row", alignItems: "center", justifyContent: "space-between", padding: "9px 0", borderBottom: `1px solid ${LINE}`, fontFamily: sans, fontSize: 21, fontWeight: 500, color: TEXT }}>
            <div style={{ display: "flex" }}>{say(roles[r])}</div>
            <div style={{ display: "flex", fontFamily: "Frank Ruhl Libre", fontWeight: 700, fontSize: 28, color: INK }}>{String(seatsOf(r))}</div>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", flexDirection: he ? "row-reverse" : "row", alignItems: "flex-end", justifyContent: "space-between", marginTop: "auto" }}>
        <OgNameplate scale={0.66} />
        <div style={{ display: "flex", flexDirection: "column", alignItems: he ? "flex-start" : "flex-end", fontSize: 16 }}>
          <div style={{ display: "flex", fontFamily: "Public Sans", fontWeight: 600 }}>israelvotes.org</div>
          <div style={{ display: "flex", fontFamily: sans, fontWeight: 500, color: INK3, marginTop: 4 }}>{say(t.checked(longDate(g.checked, lang)))}</div>
        </div>
      </div>
    </div>
  );
  const grid = (
    <div key="grid" style={{ display: "flex", flexGrow: 1, alignItems: "center", justifyContent: he ? "flex-start" : "flex-end" }}>
      <div style={{ display: "flex", position: "relative", width: W + 44, height: H }}>
        <svg width={W + 4} height={H} viewBox={`0 0 ${W + 4} ${H}`} style={{ position: "absolute", left: he ? 40 : 0, top: 0 }}>
          {seats.flatMap((s, i) => seat(i, (he ? COLS - 1 - (i % COLS) : i % COLS) * P, Math.floor(i / COLS) * P, s.role, s.list))}
          <line x1={0} x2={W + 4} y1={ruleY} y2={ruleY} stroke={INK} strokeWidth={4} />
        </svg>
        <div style={{ display: "flex", position: "absolute", left: he ? 4 : W + 14, top: ruleY - 14, fontWeight: 700, fontSize: 26, lineHeight: 1, color: INK }}>{MAJORITY}</div>
      </div>
    </div>
  );
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", background: PAPER, color: INK, padding: "56px 64px", fontFamily: "Frank Ruhl Libre" }}>{he ? [grid, text] : [text, grid]}</div>,
    { ...size, fonts: await ogFonts(), headers },
  );
}
