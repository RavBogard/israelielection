"use client";
import { CAMPS, type Camp } from "@/lib/camps";
import type { TownGroup } from "@/lib/voters";
import { useTowns } from "./useTowns";
import "./government-voters.css";

export const SIDE: Record<Camp, string> = { coalition: "Coalition parties", byachad: "B'Yachad", raam: "Ra'am", jl: "Joint List", opposition: "Opposition parties" };
const pct = (n: number) => `${Math.round(n * 100)}%`;

export function SideKey() {
  return <ul className="fig-key gv-key">{CAMPS.map((c) => <li key={c}><i className={`gv-sw gv-${c}`} />{SIDE[c]}</li>)}<li><i className="gv-sw gv-none" />Parties outside the Knesset</li></ul>;
}

/** How one group of towns voted, 2022 over 2026, by side of the government in office. */
export function Bars({ g }: { g: TownGroup }) {
  return (
    <div className="gv-bars">
      {([2022, 2026] as const).map((year, i) => {
        const v = g.camps[i];
        return (
          <div key={year} className="gv-row">
            <span>{year}</span>
            <div className="gv-bar" role="img" aria-label={`${year}: ${CAMPS.filter((c) => v[c] > 0).map((c) => `${SIDE[c]} ${pct(v[c])}`).join(", ")}`}>
              {CAMPS.map((c) => v[c] > 0 && <i key={c} className={`gv-${c}`} style={{ width: `${v[c] * 100}%` }}>{v[c] >= 0.1 && pct(v[c])}</i>)}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** The bars for one community on the Communities index. */
export default function SideBars({ slug }: { slug: string }) {
  const data = useTowns();
  const g = data?.state === "ready" ? data.groups.find((x) => x.slug === slug) : undefined;
  if (g) return <Bars g={g} />;
  return <p className="fig-note" role="status">{data ? "The town results are not available right now." : "Loading the town results."}</p>;
}
