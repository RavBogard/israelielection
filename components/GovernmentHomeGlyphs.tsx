import { GW, GH } from "./HomeGlyphs";
import { factionsByRole, listOf, paint } from "@/components/gov-graphics/paint";
import { MAJORITY } from "@/lib/coalition";
import { keyDates, markOf, partnerLoss, tensionColumns, tensionRows } from "@/lib/gov-graphics";
import { daysBetween } from "@/lib/gov-days";
import { governmentInOffice as g } from "@/lib/government-in-office";
import { lettersOf } from "@/lib/letters";
import { squarify } from "@/lib/treemap";

/*
 * The pictures under the hall on the home page, each drawn from the government's record in the look of the figure it opens.
 * They share the 300×190 box and the sheet of the other home pictures (components/HomeGlyphs.tsx).
 */
const box = { viewBox: `0 0 ${GW} ${GH}`, "aria-hidden": true, focusable: "false" } as const;
const backers = () => [...factionsByRole("coalition"), ...factionsByRole("support")];

/** What holds it together: today's votes, then what is left without each partner, against 61. */
export function LeavesGlyph() {
  const loss = partnerLoss(), w = 260 / (loss.total + 2), rows = [null, ...loss.rows.map((r) => r.id)], pitch = 158 / rows.length;
  return (
    <svg className="gl" {...box}>
      {rows.map((id, i) => {
        const seen = backers().filter((f) => f.id !== id);
        return seen.map((f, k) => <rect key={`${id}-${f.id}`} x={20 + seen.slice(0, k).reduce((a, x) => a + x.seats, 0) * w} y={16 + i * pitch} width={f.seats * w - 1.5} height={pitch - 7} style={{ ...paint(f), fill: "var(--pc)" }} />);
      })}
      <line x1={20 + MAJORITY * w} x2={20 + MAJORITY * w} y1="8" y2="178" stroke="var(--ink)" strokeWidth="3" />
    </svg>
  );
}

/** Where it is strained: each dispute's two sides, party by party. */
export function StrainsGlyph() {
  const rows = tensionRows.filter((r) => !r.counts), cw = 250 / tensionColumns.length, rh = 160 / rows.length;
  return (
    <svg className="gl" {...box}>
      {rows.map((r, i) => tensionColumns.map((id, k) => {
        const side = markOf(r, id).side, x = 25 + (k + .5) * cw, y = 15 + (i + .5) * rh;
        return side === "a" ? <rect key={`${r.id}-${id}`} x={x - 12} y={y - 12} width="24" height="24" fill="var(--side-a)" />
          : side === "b" ? <rect key={`${r.id}-${id}`} x={x - 9.5} y={y - 9.5} width="19" height="19" fill="none" stroke="var(--side-b)" strokeWidth="5" />
          : <line key={`${r.id}-${id}`} x1={x - 6} x2={x + 6} y1={y} y2={y} stroke="var(--line-2)" strokeWidth="3" />;
      }))}
    </svg>
  );
}

/** What is due next: the days left to each coming date, the budget's last. */
export function DatesGlyph({ today }: { today: string }) {
  const ahead = keyDates().filter((d) => d.status === "ahead" && d.date >= today), budget = ahead.find((d) => d.id === "budget");
  const shown = [...ahead.filter((d) => d !== budget && (!budget || d.date < budget.date)).slice(0, 4), ...(budget ? [budget] : [])];
  if (!shown.length) return <svg className="gl" {...box} />;
  const max = Math.max(1, ...shown.map((d) => daysBetween(today, d.date))), pitch = 160 / shown.length;
  return (
    <svg className="gl" {...box}>
      {shown.map((d, i) => {
        const y = 17 + i * pitch, w = Math.max(5, (daysBetween(today, d.date) / max) * 260), h = pitch - 12;
        return (
          <g key={d.id}>
            <rect x="20" y={y} width="260" height={h} fill="var(--cell)" />
            {d.basis === "reported" ? <rect x="21.5" y={y + 1.5} width={Math.max(3, w - 3)} height={h - 3} fill="var(--sheet)" stroke="var(--ink-2)" strokeWidth="3" /> : <rect x="20" y={y} width={w} height={h} fill={`var(--side-${d.basis === "law" ? "a" : "b"})`} />}
          </g>
        );
      })}
    </svg>
  );
}

/** What could end it: the seats of Netanyahu's bloc towards the 61 it takes to vote the government out. */
export function EndsGlyph({ bloc }: { bloc: { id: string; partyId?: string | null; seats: number }[] }) {
  const seats = bloc.flatMap((f) => Array.from({ length: f.seats }, () => f)), cols = 11, p = 24;
  return (
    <svg className="gl" {...box}>
      {Array.from({ length: MAJORITY }, (_, i) => {
        const f = seats[i], cx = 30 + (i % cols) * p, cy = 23 + Math.floor(i / cols) * p;
        return f ? <circle key={i} cx={cx} cy={cy} r="9" style={{ ...paint(f), fill: "var(--pc)" }} /> : <circle key={i} cx={cx} cy={cy} r="8" fill="none" stroke="var(--ink-2)" strokeWidth="1.8" strokeDasharray="3 2.6" />;
      })}
    </svg>
  );
}

/** The Coalition Builder: a hand of ballot slips from the largest coalition lists. */
export function SlipsGlyph() {
  const picks = factionsByRole("coalition").filter((f) => lettersOf[listOf(f)]).sort((a, b) => b.seats - a.seats).slice(0, 3), W = 112, H = 150;
  return (
    <svg className="gl gl-builder" {...box}>
      {picks.map((f, i) => {
        const mid = i - (picks.length - 1) / 2;
        return (
          <g key={f.id} transform={`translate(${GW / 2 + mid * 66} ${GH + 12}) rotate(${mid * 6}) translate(${-W / 2} ${-H})`}>
            <rect className="paper" width={W} height={H} /><rect width={W} height="9" style={{ ...paint(f), fill: "var(--pc)" }} />
            <text className="let" x="11" y="54" lang="he">{lettersOf[listOf(f)]}</text><text className="seats" x="11" y="84">{f.seats}</text>
          </g>
        );
      })}
    </svg>
  );
}

/** The parties: every faction as a tile sized by its seats, the government's side by side with the rest. */
export function PartiesGlyph() {
  const side = (inside: boolean) => g.factions.filter((f) => (f.role === "coalition") === inside);
  const total = (fs: typeof g.factions) => fs.reduce((a, f) => a + f.seats, 0);
  const x = (total(side(true)) / total(g.factions)) * GW;
  return (
    <svg className="gl" {...box}>
      {[{ fs: side(true), x: 0, w: x }, { fs: side(false), x, w: GW - x }].flatMap((s) => squarify([...s.fs].sort((a, b) => b.seats - a.seats).map((f) => ({ id: f.id, v: f.seats })), s.x, 0, s.w, GH)).map((r) => (
        <rect key={r.id} x={r.x + 1.5} y={r.y + 1.5} width={Math.max(0, r.w - 3)} height={Math.max(0, r.h - 3)} style={{ ...paint(g.factions.find((f) => f.id === r.id)!), fill: "var(--pc)" }} />
      ))}
    </svg>
  );
}

/** Get to May 9: the month's page, its last day before the Knesset dissolves marked. */
export function MayGlyph() {
  const p = 34, first = new Date(Date.UTC(2027, 4, 1)).getUTCDay();
  return (
    <svg className="gl gl-may" {...box}>
      {Array.from({ length: 31 }, (_, d) => {
        const i = d + first, x = 31 + (i % 7) * p, y = 10 + Math.floor(i / 7) * (p - 6), day = d + 1;
        return y + 24 > GH ? null : (
          <g key={day}><rect x={x} y={y} width={p - 4} height={p - 10} fill={day === 9 ? "var(--side-b)" : day < 9 ? "var(--side-a)" : "var(--cell)"} />
            {day === 9 && <text x={x + (p - 4) / 2} y={y + 18.5} textAnchor="middle">9</text>}</g>
        );
      })}
    </svg>
  );
}
