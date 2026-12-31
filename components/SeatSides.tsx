import { BOX, tally, type Place, type Side } from "@/lib/seat-sides";
import "./seat-sides.css";

/** 120 people on two sides of an aisle. When `at` changes they walk to their new places. */
export default function SeatSides({ at, colors, says, label }: { at: Place[]; colors: string[]; says: Record<Side, string>; label: string }) {
  const n = tally(at.map((x) => x[0])), mid = BOX.w / 2;
  return (
    <svg className="seat-sides" viewBox={`0 0 ${BOX.w} ${BOX.h}`} role="img" aria-label={`${label}. ${says.for}: ${n.for}. ${says.against}: ${n.against}. ${says.out}: ${n.out}.`}>
      {n.out > 0 && <text x={mid} y={14} textAnchor="middle" className="ss-out">{says.out}: {n.out}</text>}
      <text x={mid - 14} y={BOX.numbers} textAnchor="end" className="ss-n"><tspan className="ss-l">{says.against} </tspan>{n.against}</text>
      <text x={mid + 14} y={BOX.numbers} className="ss-n">{n.for}<tspan className="ss-l"> {says.for}</tspan></text>
      <line x1={mid} x2={mid} y1={BOX.numbers - 24} y2={BOX.h} className="ss-mid" />
      {at.map(([side, x, y, size, ring], k) => (
        <g key={k} className={`ss-p ${side}`} style={{ transform: `translate(${x}px, ${y}px) scale(${size / 21})`, transitionDelay: `${(k % 24) * 9}ms`, color: colors[k] }}>
          <path d="M-8 9C-9 1 -5 0 0 0C5 0 9 1 8 9Q0 10.5 -8 9Z" /><circle cy={-4.4} r={4.3} />
          {ring === 1 && <circle r={11} className="ss-ring" />}
        </g>
      ))}
    </svg>
  );
}
