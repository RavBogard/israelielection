"use client";
import { useMemo, useState } from "react";
import { CAMPS, campRow, type Camp } from "@/lib/camps";
import type { GovernmentMapText } from "@/lib/i18n/vote-map-government";
import { project, type Places, type VoteMapElection } from "@/lib/votemap";

type Show = "now" | "then" | "change";
type Dot = { code: number; name: string; x: number; y: number; n: number };
const num = (n: number) => n.toLocaleString("en-US");
/** Largest circle's radius, as a share of a panel's width. */
const MAX_R = 0.11;

/** One small map per side of the government, circles sized by that side's votes on one shared scale. */
export default function SideMaps({ then, now, places, g, view, westBank, land, onPick }: {
  then: VoteMapElection; now: VoteMapElection; places: Places; g: GovernmentMapText;
  view: { x: number; y: number; w: number; h: number }; westBank: string; land: string; onPick: (code: number) => void;
}) {
  const [show, setShow] = useState<Show>("now");
  const panels = useMemo(() => {
    const before = new Map(then.rows.map((r) => [r[0], r])), after = new Map(now.rows.map((r) => [r[0], r]));
    const dots: Record<Camp, Dot[]> = { coalition: [], raam: [], jl: [], opposition: [] };
    for (const code of new Set([...before.keys(), ...after.keys()])) {
      const p = places[code];
      if (!p || !p[1]) continue;
      // A town in only one of the two files has no change to draw.
      if (show === "change" && !(before.has(code) && after.has(code))) continue;
      const a = campRow(then, before.get(code)), b = campRow(now, after.get(code));
      const [x, y] = project([p[2], p[1]]);
      for (const c of CAMPS) {
        const n = show === "now" ? (b?.[c] ?? 0) : show === "then" ? (a?.[c] ?? 0) : (b?.[c] ?? 0) - (a?.[c] ?? 0);
        if (n) dots[c].push({ code, name: p[0], x, y, n });
      }
    }
    for (const c of CAMPS) dots[c].sort((a, b) => Math.abs(b.n) - Math.abs(a.n));
    return dots;
  }, [then, now, places, show]);
  const max = Math.max(...CAMPS.map((c) => Math.abs(panels[c][0]?.n ?? 0)), 1);
  const labels: Record<Show, string> = { now: now.date.slice(0, 4), then: then.date.slice(0, 4), change: g.votesChange };
  return (
    <section className="vm-sides" aria-labelledby="vm-sides-h">
      <h2 id="vm-sides-h">{g.sides}</h2>
      <p className="vm-sub">{g.sidesScale}</p>
      <div className="vm-toggle" role="group" aria-label={g.sides}>
        {(["now", "then", "change"] as const).map((s) => <button key={s} type="button" aria-pressed={show === s} onClick={() => setShow(s)}>{labels[s]}</button>)}
      </div>
      {show === "change" && <ul className="fig-key"><li><i className="vm-dot" />{g.gained}</li><li><i className="vm-dot lost" />{g.lost}</li></ul>}
      <div className="vm-panels">
        {CAMPS.map((c) => {
          const top = panels[c].slice(0, 3);
          return (
            <figure key={c} className={`vm-panel vm-p-${c}`}>
              <figcaption>{g[c]}</figcaption>
              <svg viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`} aria-hidden="true" style={{ direction: "ltr" }}>
                <path d={land} className="land" />
                <path d={westBank} className="wb" />
                {panels[c].map((d) => <circle key={d.code} cx={d.x} cy={d.y} r={view.w * MAX_R * Math.sqrt(Math.abs(d.n) / max)} className={d.n < 0 ? "lost" : undefined} />)}
              </svg>
              <p className="vm-k">{show === "change" ? g.largest : g.most}</p>
              <ol>
                {top.map((d) => <li key={d.code}><button type="button" onClick={() => onPick(d.code)}><bdi lang="en">{d.name || d.code}</bdi></button> <bdi dir="ltr">{show === "change" ? (d.n > 0 ? "+" : "−") : ""}{num(Math.abs(d.n))}</bdi></li>)}
              </ol>
            </figure>
          );
        })}
      </div>
      <p className="fig-note">{g.sidesNote} {g.families}</p>
    </section>
  );
}
