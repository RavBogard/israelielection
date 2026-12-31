"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { campRow, changeLists, changeVotes, type ChangeCamp } from "@/lib/camps";
import { localFigure } from "@/lib/i18n/figures";
import { useLang } from "@/lib/i18n/lang";
import type { GovernmentMapText } from "@/lib/i18n/vote-map-government";
import { mapMessage } from "@/lib/i18n/vote-map";
import { project, type Places, type VoteMapElection } from "@/lib/votemap";

type Box = { x: number; y: number; w: number; h: number };
type Group = ChangeCamp | "all";
type Move = { code: number; name: string; x: number; y: number; then: number; now: number; d: number };
const GROUPS: Group[] = ["government", "raam", "jl", "opposition", "all"];
/** Points swing wildly in tiny places, so that view leaves them out. */
const MIN_VALID = 1000;
/** Drawing height in CSS pixels before it is measured, equal to .vm-arrow-map svg in votemap.css. */
const HEIGHT = 560;
/** The longest arrow, as a share of the drawing's height. */
const LONGEST = 0.2;
/** Tel Aviv and the center, where most arrows would otherwise overlap: longitude and latitude corners. */
const [cx0, cy0] = project([34.62, 32.36]), [cx1, cy1] = project([35.12, 31.72]);
const inCenter = (m: Move) => m.x > cx0 && m.x < cx1 && m.y > cy0 && m.y < cy1;

/** One panel: an arrow per town, up for a gain and down for a loss, with the largest changes named where they fit. */
function Panel({ title, box, moves, max, fmt, land, westBank, name, onPick }: {
  title: string; box: Box; moves: Move[]; max: number; fmt: (d: number) => string; land: string; westBank: string; name: (m: Move) => boolean; onPick: (code: number) => void;
}) {
  // A narrow screen shrinks the drawing, so one CSS pixel is measured: labels and arrowheads keep their size.
  const svg = useRef<SVGSVGElement>(null), [height, setHeight] = useState(HEIGHT);
  useEffect(() => {
    const watch = new ResizeObserver(([e]) => e.contentRect.height > 0 && setHeight(e.contentRect.height));
    if (svg.current) watch.observe(svg.current);
    return () => watch.disconnect();
  }, []);
  const u = box.h / height, long = box.h * LONGEST, size = 13 * u;
  const inside = moves.filter((m) => m.x > box.x && m.x < box.x + box.w && m.y > box.y && m.y < box.y + box.h);
  const shown = inside.filter((m) => (Math.abs(m.d) / max) * long >= 1.5 * u);
  const labels: { m: Move; x: number; y: number; end: boolean }[] = [];
  const taken: [number, number, number, number][] = [];
  for (const m of shown.filter((m) => name(m) && (Math.abs(m.d) / max) * long >= 6 * u)) {
    if (labels.length === 6) break;
    const width = Math.max(m.name.length, fmt(m.d).length) * size * 0.58, tip = m.y - (m.d / max) * long;
    // West of the middle the label goes out to sea; it takes the other side when it would leave the drawing.
    for (const end of m.x < box.x + box.w / 2 ? [true, false] : [false, true]) {
      const x = m.x + (end ? -6 * u : 6 * u), x0 = end ? x - width : x, y = (tip + m.y) / 2;
      const r: [number, number, number, number] = [x0, y - size * 1.2, x0 + width, y + size * 1.2];
      if (x0 < box.x || x0 + width > box.x + box.w || r[1] < box.y || r[3] > box.y + box.h || taken.some((t) => r[0] < t[2] && r[2] > t[0] && r[1] < t[3] && r[3] > t[1])) continue;
      taken.push(r); labels.push({ m, x, y, end });
      break;
    }
  }
  return (
    <figure className="vm-arrow-map">
      <figcaption>{title}</figcaption>
      <svg ref={svg} viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`} aria-hidden="true" style={{ direction: "ltr", aspectRatio: `${box.w} / ${box.h}`, "--ratio": box.w / box.h } as React.CSSProperties}>
        <path d={land} className="land" />
        <path d={westBank} className="wb" />
        {shown.map((m) => {
          const len = (Math.abs(m.d) / max) * long, up = m.d > 0 ? -1 : 1, tip = m.y + up * len, head = Math.min(len, 6 * u);
          return (
            <g key={m.code} className={m.d > 0 ? "up" : "down"} onClick={() => onPick(m.code)}>
              <path d={`M${m.x},${m.y}V${tip - up * head * 0.8}`} />
              <path d={`M${m.x},${tip}l${-head * 0.6},${-up * head}h${head * 1.2}z`} className="head" />
            </g>
          );
        })}
        {labels.map(({ m, x, y, end }) => (
          <text key={m.code} x={x} y={y} fontSize={size} textAnchor={end ? "end" : "start"} strokeWidth={3.5 * u}>
            <tspan x={x} dy="-0.1em">{m.name}</tspan><tspan x={x} dy="1.1em">{fmt(m.d)}</tspan>
          </text>
        ))}
      </svg>
    </figure>
  );
}

/** Change between the two elections, one group at a time, for the same party families (CHANGE_CAMPS in lib/camps.ts). */
export default function ChangeMap({ then, now, places, g, town, view, westBank, land, onPick }: {
  then: VoteMapElection; now: VoteMapElection; places: Places; g: GovernmentMapText; town: string; view: Box; westBank: string; land: string; onPick: (code: number) => void;
}) {
  const lang = useLang(), num = (n: number) => localFigure(Math.round(n).toLocaleString("en-US"), lang);
  const [group, setGroup] = useState<Group>("government");
  const [points, setPoints] = useState(false);
  const moves = useMemo(() => {
    const before = new Map(then.rows.map((r) => [r[0], r]));
    return now.rows.flatMap((r): Move[] => {
      const a = before.get(r[0]), p = places[r[0]];
      if (!a || !p || !p[1] || (points && (a[3] < MIN_VALID || r[3] < MIN_VALID))) return [];
      const of = (e: VoteMapElection, row: number[]) => {
        if (group === "all") return points ? (row[1] > 0 ? (row[2] / row[1]) * 100 : null) : row[3];
        const v = campRow(e, row);
        return v ? (points ? (changeVotes(v, group) / v.valid) * 100 : changeVotes(v, group)) : points ? null : 0;
      };
      const x = of(then, a), y = of(now, r);
      if (x === null || y === null) return [];
      const [px, py] = project([p[2], p[1]]);
      return [{ code: r[0], name: p[0] || String(r[0]), x: px, y: py, then: x, now: y, d: y - x }];
    }).sort((a, b) => Math.abs(b.d) - Math.abs(a.d));
  }, [then, now, places, group, points]);
  const max = Math.max(Math.abs(moves[0]?.d ?? 0), 1e-9);
  const signed = (d: number) => `${d > 0 ? "+" : "−"}${points ? localFigure(Math.abs(d).toFixed(1), lang) : num(Math.abs(d))}`;
  const val = (n: number) => (points ? localFigure(`${n.toFixed(1)}%`, lang) : num(n));
  const labels: Record<Group, string> = { government: g.withB, raam: g.raam, jl: g.jl, opposition: g.opposition, all: g.everyone };
  // Room above the northern towns for their arrows, and at the sides for names.
  const h = view.h * 1.12, w = Math.max(view.w, h * 0.5), country: Box = { x: view.x - (w - view.w) / 2, y: view.y - view.h * 0.12, w, h };
  const years = [then, now].map((e) => e.date.slice(0, 4));
  return (
    <section className={`vm-change vm-p-${group === "government" ? "coalition" : group}`} aria-labelledby="vm-change-h">
      <h2 id="vm-change-h">{g.arrows}</h2>
      <p className="vm-sub">{g.arrowsDek}</p>
      <div className="vm-controls">
        <label>{g.group}
          <select value={group} onChange={(e) => setGroup(e.target.value as Group)}>{GROUPS.map((x) => <option key={x} value={x}>{labels[x]}</option>)}</select>
        </label>
        <div className="vm-toggle" role="group" aria-label={g.measure}>
          {[false, true].map((p) => <button key={String(p)} type="button" aria-pressed={points === p} onClick={() => setPoints(p)}>{p ? (group === "all" ? `${g.turnout}: ${g.pointsOf}` : g.pointsOf) : g.votes}</button>)}
        </div>
      </div>
      <ul className="fig-key"><li><i className="vm-arrow up" />{g.up}</li><li><i className="vm-arrow down" />{g.down}</li>{moves[0] && <li>{mapMessage(g.longest, moves[0].name, signed(moves[0].d))}</li>}</ul>
      <div className="vm-arrow-maps">
        <Panel title={g.country} box={country} name={(m) => !inCenter(m)} {...{ moves, max, land, westBank, onPick }} fmt={signed} />
        <Panel title={g.center} box={{ x: cx0, y: cy0, w: cx1 - cx0, h: cy1 - cy0 }} name={() => true} {...{ moves, max, land, westBank, onPick }} fmt={signed} />
        <div className="vm-tw" role="region" tabIndex={0} aria-label={g.largest}>
          <table className="vm-change-table">
            <caption>{g.largest}</caption>
            <thead><tr><th scope="col">{town}</th><th scope="col">{years[0]}</th><th scope="col">{years[1]}</th><th scope="col">{g.change}</th></tr></thead>
            <tbody>{moves.slice(0, 10).map((m) => (
              <tr key={m.code}><th scope="row"><button type="button" onClick={() => onPick(m.code)}><bdi lang="en">{m.name}</bdi></button></th><td>{val(m.then)}</td><td>{val(m.now)}</td><td><bdi dir="ltr">{signed(m.d)}</bdi></td></tr>
            ))}</tbody>
          </table>
        </div>
      </div>
      {points && <p className="fig-note">{mapMessage(g.min, num(MIN_VALID))}</p>}
      <details className="vm-table">
        <summary>{g.pairs}</summary>
        <div className="vm-tw" role="region" tabIndex={0} aria-label={g.pairs}>
          <table>
            <thead><tr><th scope="col">{g.group}</th><th scope="col">{years[0]}</th><th scope="col">{years[1]}</th></tr></thead>
            <tbody>{GROUPS.filter((x): x is ChangeCamp => x !== "all").map((x) => <tr key={x}><th scope="row">{labels[x]}</th><td><bdi lang="en">{changeLists(then, x).join(", ")}</bdi></td><td><bdi lang="en">{changeLists(now, x).join(", ")}</bdi></td></tr>)}</tbody>
          </table>
        </div>
      </details>
      <p className="fig-note">{g.pairsNote} {g.sidesNote}</p>
    </section>
  );
}
