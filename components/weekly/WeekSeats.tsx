"use client";
import { useState } from "react";
import type { Side, Step } from "@/lib/weekly-seats";

const SAY: Record<Side, string> = { for: "For", against: "Against", out: "Did not vote for or against" };

/** The week's votes, one at a time: the same 120 people move to the side each took. The first is drawn without script. */
export default function WeekSeats({ steps, colors, box }: { steps: Step[]; colors: string[]; box: { w: number; h: number; numbers: number } }) {
  const [i, setI] = useState(0), s = steps[i], mid = box.w / 2;
  return (
    <figure className="wk-seats" data-testid="week-seats">
      <figcaption>The week in the Knesset’s 120 seats</figcaption>
      {steps.length > 1 && (
        <div className="wk-steps" role="group" aria-label="The week’s votes">
          {steps.map((x, k) => <button key={x.vote} type="button" aria-pressed={k === i} onClick={() => setI(k)}><small>{x.when}</small>{x.title}</button>)}
        </div>
      )}
      <svg viewBox={`0 0 ${box.w} ${box.h}`} role="img" aria-label={`${s.title}: ${s.count.for} for, ${s.count.against} against, ${s.count.out} neither.`}>
        {s.count.out > 0 && <text x={mid} y={14} textAnchor="middle" className="wk-out">{SAY.out}: {s.count.out}</text>}
        <text x={mid - 14} y={box.numbers} textAnchor="end" className="wk-n"><tspan className="wk-l">{SAY.against} </tspan>{s.count.against}</text>
        <text x={mid + 14} y={box.numbers} className="wk-n">{s.count.for}<tspan className="wk-l"> {SAY.for}</tspan></text>
        <line x1={mid} x2={mid} y1={box.numbers - 24} y2={box.h} className="wk-mid" />
        {s.at.map(([side, x, y, size, broke], k) => (
          <g key={k} className={`wk-p ${side}`} style={{ transform: `translate(${x}px, ${y}px) scale(${size / 21})`, transitionDelay: `${(k % 24) * 9}ms`, color: colors[k] }}>
            <path d="M-8 9C-9 1 -5 0 0 0C5 0 9 1 8 9Q0 10.5 -8 9Z" /><circle cy={-4.4} r={4.3} />
            {broke === 1 && <circle r={11} className="wk-ring" />}
          </g>
        ))}
      </svg>
      <div aria-live="polite">
        <p className="wk-say"><b>{s.title}</b> {s.text}</p>
        {s.at.some((x) => x[4]) && <p className="fig-note">A circled member voted against their own side.</p>}
      </div>
      <details>
        <summary>Which party voted how</summary>
        <dl>{s.key.map((g) => <div key={g.side}><dt>{SAY[g.side]}</dt><dd>{g.parties.map((p) => <span key={p.name}><i style={{ background: p.color }} aria-hidden="true" />{p.name} <b>{p.seats}</b></span>)}</dd></div>)}</dl>
      </details>
      <p className="fig-src"><a href={s.source} hrefLang="he">The Knesset’s own record of this vote (raw data, Hebrew)</a></p>
    </figure>
  );
}
