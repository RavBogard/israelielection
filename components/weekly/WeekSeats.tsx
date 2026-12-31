"use client";
import { useState } from "react";
import SeatSides from "@/components/SeatSides";
import type { Side } from "@/lib/seat-sides";
import type { Step } from "@/lib/weekly-seats";

const SAY: Record<Side, string> = { for: "For", against: "Against", out: "Did not vote for or against" };

/** The week's votes, one at a time: the same 120 people move to the side each took. The first is drawn without script. */
export default function WeekSeats({ steps, colors }: { steps: Step[]; colors: string[] }) {
  const [i, setI] = useState(0), s = steps[i];
  return (
    <figure className="wk-seats" data-testid="week-seats">
      <figcaption>The week in the Knesset’s 120 seats</figcaption>
      {steps.length > 1 && (
        <div className="wk-steps" role="group" aria-label="The week’s votes">
          {steps.map((x, k) => <button key={x.vote} type="button" aria-pressed={k === i} onClick={() => setI(k)}><small>{x.when}</small>{x.title}</button>)}
        </div>
      )}
      <SeatSides at={s.at} colors={colors} says={SAY} label={s.title} />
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
