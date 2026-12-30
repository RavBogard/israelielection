"use client";
import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { chamberLayout } from "@/lib/chamber";
import type { Role } from "@/lib/government-in-office";
import "./party-stroke.css";
import "./government-chamber.css";

export type HallParty = {
  id: string; name: string; seats: number; role: Role; style: CSSProperties; title: string;
  /** Set for a party the government counts on: what is left without it, in the edition's words. */
  without?: { left: string; short: string; line: string; href: string };
};
export type HallText = { aria: string; votes: string; majority: string; coalition: string; support: string; line: string; prompt: string; note: string; tryIt: string };

const LAYOUT = chamberLayout(120);
/** The empty places under the seats, as one path of round dots. */
const EMPTY = LAYOUT.map((s) => `M${s.x.toFixed(1)},${s.y.toFixed(1)}h0`).join("");
/** The opening sweep, in ms: the coalition from the right, a pause at its total, the outside support over the line, the rest. */
const LEAD = 300, PER = 22, PARTY_BEAT = 110, ROLE_BEAT = 560, SUPPORT_PER = 60, REST_PER = 9;

/** When each seat fills, right to left, and when the two counts in the middle run. */
function sweep(parties: HallParty[]) {
  const at: number[] = [], marks = { coalition: [LEAD, LEAD] as [number, number], support: [0, 0] as [number, number] };
  let t = LEAD, prev: HallParty | null = null;
  for (const p of parties) {
    if (prev) t += prev.role !== p.role ? (p.role === "opposition" ? 0 : ROLE_BEAT) : p.role === "coalition" ? PARTY_BEAT : 0;
    if (p.role === "support" && prev?.role !== "support") marks.support[0] = t;
    for (let k = 0; k < p.seats; k++) { at.push(t); t += p.role === "coalition" ? PER : p.role === "support" ? SUPPORT_PER : REST_PER; }
    if (p.role === "coalition") marks.coalition[1] = t;
    if (p.role === "support") marks.support[1] = t;
    prev = p;
  }
  if (!marks.support[0]) marks.support = [marks.coalition[1], marks.coalition[1]];
  return { at, marks };
}

/**
 * The home page's opening picture: the 120 seats as the
 * plenum, filling from the right until the government's votes cross the line at 61. Taking a party away slides the
 * others together, so the gap to the line shows. The sweep is CSS alone, so it runs before any script and is off under
 * reduced motion; the drawing underneath is always complete.
 */
export default function GovernmentChamber({ parties, t, coalition, support }: { /** From the right of the hall to the left: coalition, support, abstained, opposition. */ parties: HallParty[]; t: HallText; coalition: number; support: number }) {
  const [gone, setGone] = useState<string | null>(null), [touched, setTouched] = useState(false);
  const pick = (id: string | null) => { setTouched(true); setGone((g) => (g === id ? null : id)); };
  const backs = parties.filter((p) => p.without), picked = backs.find((p) => p.id === gone);
  const order = picked ? [...backs.filter((p) => p !== picked), picked, ...parties.filter((p) => !p.without)] : parties;
  const starts = (list: HallParty[]) => Object.fromEntries(list.map((p, i) => [p.id, list.slice(0, i).reduce((a, x) => a + x.seats, 0)]));
  const from = starts(order), base = starts(parties), { at, marks } = sweep(parties);
  const vars = { "--gc-c": coalition, "--gc-s": support, "--gc-c0": `${marks.coalition[0]}ms`, "--gc-cd": `${marks.coalition[1] - marks.coalition[0]}ms`, "--gc-s0": `${marks.support[0]}ms`, "--gc-sd": `${marks.support[1] - marks.support[0]}ms`, "--gc-end": `${marks.support[1]}ms` } as CSSProperties;
  return (
    <div className={`gc${touched ? "" : " gc-sweep"}`} style={vars} data-testid="government-chamber">
      <div className="gc-hall">
        <svg viewBox="0 -32 620 356" role="img" aria-label={t.aria}>
          <defs>{parties.filter((p) => p.role === "support").map((p) => <linearGradient key={p.id} id={`gc-half-${p.id}`} x1="0" y1="0" x2="1" y2="1" style={p.style}><stop offset=".5" stopColor="var(--pc)" /><stop offset=".5" stopColor="var(--sheet)" /></linearGradient>)}</defs>
          <path className="gc-empty" d={EMPTY} />
          {parties.map((p) => (
            <g key={p.id} className={`pstroke gc-p gc-${p.role}${p === picked ? " gc-gone" : ""}${p.without ? " gc-can" : ""}`} style={p.role === "support" ? { ...p.style, "--gc-fill": `url(#gc-half-${p.id})` } as CSSProperties : p.style} onClick={p.without ? () => pick(p.id) : undefined}>
              <title>{p.title}</title>
              {Array.from({ length: p.seats }, (_, k) => {
                const s = LAYOUT[LAYOUT.length - 1 - from[p.id] - k];
                return <circle key={k} r="11.2" style={{ translate: `${s.x.toFixed(1)}px ${s.y.toFixed(1)}px`, animationDelay: `${at[base[p.id] + k]}ms` }} />;
              })}
            </g>
          ))}
          <line x1="310" x2="310" y1="-8" y2="204" className="gc-line" />
          <text x="310" y="-15" textAnchor="middle" className="gc-line-label">{t.line}</text>
        </svg>
        <p className="gc-count" aria-hidden="true">
          <b>{picked ? picked.without!.left : t.votes}</b>
          <span className="gc-now">{picked ? picked.without!.short : t.majority}</span>
          <span className="gc-then">{t.coalition}</span>
          {support > 0 && <span className="gc-then gc-plus">+ {t.support}</span>}
        </p>
      </div>
      <div className="gc-pick" role="group" aria-labelledby="gc-prompt">
        <p id="gc-prompt">{t.prompt}</p>
        <div className="gc-chips">
          {backs.map((p) => (
            <button key={p.id} type="button" aria-pressed={p === picked} onClick={() => pick(p.id)} style={p.style} className="pstroke">
              <i aria-hidden="true" />{p.name} <b>{p.seats}</b>
            </button>
          ))}
        </div>
        <div aria-live="polite">{picked && <p className="gc-result"><b>{picked.without!.line}</b> {t.note} <Link href={picked.without!.href}>{t.tryIt}</Link></p>}</div>
      </div>
    </div>
  );
}
