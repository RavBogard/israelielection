import { ImageResponse } from "next/og";
import type { ReactNode } from "react";
import { OgNameplate, SIZE, ogFonts } from "@/lib/og";
import { visualOrder } from "@/lib/og-rtl";
import type { Lang } from "@/lib/i18n";
import { mediumDate } from "@/lib/format";
import { governmentInOffice as g0, seatsOf } from "@/lib/government-in-office";
import { GOV_GRAPHICS } from "@/lib/i18n/gov-graphics";
import { pageText } from "@/lib/i18n/page-text";
import { metaOn } from "@/lib/page-meta";
import { hallData, type HallData } from "./build";
import { COLOR, mix, ORDER, ORDER_21 } from "./colors";
import { momentWords, type Moment } from "./moments";

/**
 * The picture a chat app shows when someone sends a moment: the 120 seats as they stood, on the ground that says when
 * (dusk for the past, paper for now, pale sky for what has not happened). `seating` decides who sits where and is tested
 * against the record; the rest only draws it.
 */
type Style = "solid" | "half" | "soft" | "ghost";
export type Sitter = { p: string; style: Style; ring?: boolean };
export type Seating =
  | { kind: "house"; seats: Sitter[]; count: number | null; line: boolean }
  | { kind: "sides"; for: Sitter[]; against: Sitter[]; out: Sitter[]; gone: Sitter[]; labels: { for: string; against: string; out: string; gone: string } }
  | { kind: "groups"; groups: { label: string; seats: Sitter[] }[] };

const rank = (order: string[]) => (a: Sitter, b: Sitter) => +!!b.ring - +!!a.ring || order.indexOf(a.p) - order.indexOf(b.p);

export function seating(D: HallData, { stop: s, issue, signed, branch }: Moment): Seating {
  const T = D.words, inGov = (p: string) => D.party[p]?.r === "coalition", house = D.stops.find((x) => x.kind === "now")!.seats!, unit = (m: string | null, p: string) => (m && D.rebels.includes(m) ? "rebels" : p);
  if (issue) {
    const all = house.map(([, , p]): Sitter => ({ p, style: "solid" })).sort(rank(ORDER));
    if (signed) return { kind: "sides", for: all.filter((m) => inGov(m.p)), against: all.filter((m) => !inGov(m.p)).map((m) => ({ ...m, style: "soft" })), out: [], gone: [], labels: { for: T.signed, against: T.notSigned, out: "", gone: "" } };
    return { kind: "groups", groups: [...issue.stances.map(([id, label]) => ({ label, seats: all.filter((m) => issue.pos[m.p].stance === id) })), { label: T.unsaid, seats: all.filter((m) => !issue.pos[m.p].stance).map((m): Sitter => ({ ...m, style: "ghost" })) }].filter((g) => g.seats.length) };
  }
  if (s.kind === "gov") {
    const order = { c: 0, s: 1, o: 2 }, seats = [...s.parts!].sort((a, b) => order[a[3]] - order[b[3]]).flatMap(([p, , k, r]) => Array.from({ length: k }, (): Sitter => ({ p, style: r === "c" || s.co == null ? "solid" : r === "s" ? "half" : "soft" })));
    return { kind: "house", seats, count: s.co ?? null, line: true };
  }
  if (s.kind === "vote") {
    const L = s.seats!.map(([, , p, c, broke]) => ({ p, c, style: "solid" as Style, ring: !!broke || (!!s.need61 && c === "f" && inGov(p)) })).sort(rank(s.old ? ORDER_21 : ORDER)), pick = (...c: string[]) => L.filter((m) => c.includes(m.c));
    return { kind: "sides", for: pick("f"), against: pick("a"), out: pick("b"), gone: pick("p", "n").map((m) => ({ ...m, style: "ghost" })), labels: { for: T.for, against: T.against, out: T.abstained, gone: pick("p").length ? T.presentOrNone : T.none } };
  }
  if (s.kind === "total") {
    const some = (n: number, style: Style) => Array.from({ length: n }, (): Sitter => ({ p: "none", style })), [f, a] = s.counts!;
    return { kind: "sides", for: some(f, "solid"), against: some(a, "solid"), out: [], gone: some(120 - f - a, "ghost"), labels: { for: T.for, against: T.against, out: "", gone: T.notCounted } };
  }
  if (s.kind === "what") {
    const side = s.forks![branch].side, L = house.map(([, m, p]) => { const u = unit(m, p); return { p, v: side[u], ring: s.hinge!.includes(u), style: (side[u] === D.base[s.test!][u] ? "solid" : "half") as Style }; }).sort(rank(ORDER)), pick = (v: string) => L.filter((m) => m.v === v);
    return { kind: "sides", for: pick("for"), against: pick("against"), out: pick("abstain"), gone: [], labels: { for: s.test === "budget" ? T.for : T.dissolve, against: T.against, out: T.out, gone: "" } };
  }
  if (s.kind === "road") return { kind: "house", seats: house.map(([, m, p]): Sitter => ({ p, style: ["rebels", "raam", "utj"].includes(unit(m, p)) ? "solid" : "soft" })).sort((a, b) => +(b.style === "solid") - +(a.style === "solid") || rank(ORDER)(a, b)), count: null, line: true };
  if (s.kind === "empty") return { kind: "house", seats: [], count: 0, line: false };
  const place = { coalition: 0, support: 1 } as Record<string, number>, at = (p: string) => place[D.party[p].r] ?? 2;
  const backing = house.filter(([, , p]) => D.party[p].r === "support").length;
  return { kind: "house", seats: house.map(([, , p]): Sitter => ({ p, style: (["solid", "half", "soft"] as const)[at(p)] })).sort((a, b) => at(a.p) - at(b.p) || rank(ORDER)(a, b)), count: (s.co ?? 0) + backing, line: true };
}

const GROUND = { past: { bg: "#2a1a2c", ink: "#fbf4ec", soft: "#cdbccb", dark: true }, now: { bg: "#f6f5f1", ink: "#0b0b0a", soft: "#5b5952", dark: false }, maybe: { bg: "#d9e8f6", ink: "#0c1b2c", soft: "#40566d", dark: false } };
type Ground = (typeof GROUND)["past"];

/** One person, as on the page: a head over a pair of shoulders. */
function Person(key: string | number, m: Sitter, x: number, y: number, s: number, g: Ground) {
  const c = COLOR[m.p] ?? COLOR.none, base = g.dark ? mix(c, "#ffffff", 0.2) : c, edge = g.dark ? mix(c, "#ffffff", 0.42) : mix(c, "#000000", 0.22), k = s * 1.1, n = (v: number) => Math.round(v * k * 10) / 10;
  const body = m.style === "ghost" ? mix(c, g.bg, 0.86) : m.style === "soft" ? mix(base, g.bg, 0.62) : m.style === "half" ? mix(base, g.bg, 0.72) : base;
  const head = m.style === "ghost" ? body : m.style === "soft" ? mix(base, g.bg, 0.5) : m.style === "half" ? base : mix(base, "#ffffff", 0.3);
  const line = m.style === "ghost" ? (g.dark ? "#b9a7b8" : mix(c, g.bg, 0.35)) : m.style === "soft" ? mix(edge, g.bg, 0.4) : edge, at = (a: number, b: number) => `${Math.round((x + a * k) * 10) / 10} ${Math.round((y + b * k) * 10) / 10}`;
  return [
    <path key={`${key}b`} d={`M${at(-0.4, 0.4)}C${at(-0.44, 0.02)} ${at(-0.24, -0.03)} ${at(0, -0.03)}C${at(0.24, -0.03)} ${at(0.44, 0.02)} ${at(0.4, 0.4)}Q${at(0, 0.47)} ${at(-0.4, 0.4)}Z`} fill={body} stroke={line} strokeWidth={n(m.style === "half" ? 0.07 : 0.045)} />,
    <circle key={`${key}h`} cx={x} cy={y - n(0.2)} r={n(0.2)} fill={head} stroke={line} strokeWidth={n(0.045)} />,
    ...(m.ring ? [<circle key={`${key}r`} cx={x} cy={y} r={n(0.5)} fill="none" stroke={g.ink} strokeWidth={2.5} />] : []),
  ];
}

/** The horseshoe of the chamber in a W by H box: seat 0 at the foot of one leg, the 61st just past the top. */
export function horseshoe(W: number, H: number) {
  const pad = 20, R = Math.min(W / 2 - pad, H - pad - 10), leg = Math.max(0, Math.min(H - R - pad - 14, R * 1.05)), cx = W / 2, cy = pad + R, rows = 5, radii = Array.from({ length: rows }, (_, i) => R * (0.47 + (0.53 * i) / (rows - 1))), len = radii.map((q) => Math.PI * q + 2 * leg), sum = len.reduce((a, b) => a + b);
  const n = len.map((l) => 2 * Math.round((60 * l) / sum)); n[rows - 1] += 120 - n.reduce((a, b) => a + b);
  const size = Math.min((R * 0.53) / (rows - 1), sum / 120) * 1.02, out: { x: number; y: number; t: number; q: number }[] = [];
  radii.forEach((q, i) => { for (let j = 0; j < n[i]; j++) { const t = (j + 0.5) / n[i], d = t * len[i], a = (d - leg) / q; out.push(d < leg ? { x: cx + q, y: cy + leg - d, t, q } : d > leg + Math.PI * q ? { x: cx - q, y: cy + d - leg - Math.PI * q, t, q } : { x: cx + q * Math.cos(a), y: cy - q * Math.sin(a), t, q }); } });
  return { places: out.sort((a, b) => a.t - b.t || a.q - b.q), size, inner: cy - radii[0], cy, r: radii[0] };
}

/** Text in a script the card's two typefaces cannot draw is left out: the chat app sets the title beside the picture anyway. */
const DRAWN: readonly Lang[] = ["en", "he", "de", "fr"];
/**
 * Facebook's app shows the middle square of a wide picture, WhatsApp and others show all of it. So everything that
 * matters stands in a column down the middle, and only the nameplate and the address stand outside it.
 */
const COLUMN = 584;
/** The largest type in which a title takes two short lines, or three small ones, broken evenly. Broken here and not by Satori, because each line of Hebrew has to be turned around on its own. */
export function titleLines(text: string, /** One line, for a drawing that needs the height. */ single = false): { size: number; lines: string[] } {
  const words = text.split(" ");
  for (const size of [84, 78, 72, 66, 60, 54, 50, 46, 42, 38]) {
    const fits = (max: number) => { const out: string[] = []; for (const w of words) { const last = out.at(-1); if (last != null && last.length + 1 + w.length <= max) out[out.length - 1] = `${last} ${w}`; else out.push(w); } return out; };
    const most = Math.floor(COLUMN / (size * 0.53)), n = fits(most).length;
    if (words.some((w) => w.length > most) || n > (single ? 1 : size > 50 ? 2 : 3)) continue;
    let even = most; while (even > 1 && fits(even - 1).length === n && fits(even - 1).every((l) => l.length <= even - 1)) even--;
    return { size, lines: fits(even) };
  }
  return { size: 38, lines: [text] };
}

/** What the home page's own picture says in place of a moment's words. */
export type Told = { when: string; title: string; under: string[]; /** Leaves out the mark at 61, for a vote that does not need 61. */ unmarked?: true };

export async function momentPicture(D: HallData, m: Moment, lang: Lang, own?: Told) {
  const g = GROUND[m.issue ? "now" : m.stop.era], S = seating(D, m), words = own ?? momentWords(D, m), he = lang === "he", told = DRAWN.includes(lang), { width: W, height: H } = roomFor(lang, words.title);
  const sans = he ? "Frank Ruhl Libre" : "Public Sans", say = (s: string) => (he ? visualOrder(s) : s);
  const svg: ReactNode[] = [], notes: ReactNode[] = [];
  // Always placed from the left: the renderer gives the wrapper around `body` no width, so `right` would leave the picture.
  const note = (key: string, x: number, y: number, body: ReactNode, side: "start" | "middle" | "end" = "middle", size = 22) => notes.push(<div key={key} style={{ position: "absolute", top: y, ...(side === "start" ? { left: x } : side === "end" ? { left: x - 600, width: 600, justifyContent: "flex-end" } : { left: x - 300, width: 600, justifyContent: "center" }), display: "flex", alignItems: "baseline", whiteSpace: "nowrap", fontFamily: sans, fontWeight: he ? 700 : 600, fontSize: size, lineHeight: 1, color: g.ink }}>{body}</div>);
  const label = (s: string) => (told ? say(s) : "");
  const big = (n: number, size: number) => <span style={{ fontFamily: "Frank Ruhl Libre", fontWeight: 700, fontSize: size, lineHeight: 0.8, margin: "0 10px" }}>{String(n)}</span>;
  // Where the labels cannot be drawn, a tick and a cross say which side is which.
  const sign = (yes: boolean) => <div style={{ display: "flex", width: 34, height: 34 }}><svg width={34} height={34} viewBox="0 0 24 24"><path d={yes ? "M4 13l5 5L20 6" : "M5 5l14 14M19 5L5 19"} fill="none" stroke={g.ink} strokeWidth={3} /></svg></div>;
  if (S.kind === "house") {
    const h = horseshoe(W, H);
    if (S.seats.length) S.seats.forEach((p, i) => svg.push(...Person(i, p, h.places[i].x, h.places[i].y, h.size, g)));
    else h.places.forEach((q, i) => svg.push(<ellipse key={i} cx={q.x} cy={q.y} rx={h.size * 0.36} ry={h.size * 0.14} fill={g.ink} fillOpacity={0.3} />));
    const y = h.inner + h.size * 0.75;
    if (S.line && !own?.unmarked) { svg.push(<line key="l" x1={W / 2} x2={W / 2} y1={0} y2={y} stroke={g.ink} strokeWidth={3} />); note("61", W / 2, y + 6, "61", "middle", 24); }
    if (S.count != null) {
      const under = !told ? [] : own ? own.under : S.count ? [D.words.inGov] : [], from = y + 38, room = H - from - 6, size = Math.min(150, h.r * 1.05, (room - under.length * 27) / 0.8), top = from + Math.max(0, (room - size * 0.8 - under.length * 27) * 0.4);
      note("n", W / 2, top, <span style={{ fontFamily: "Frank Ruhl Libre", fontWeight: 700, fontSize: size, lineHeight: 0.8 }}>{String(S.count)}</span>);
      under.forEach((u, i) => note(`u${i}`, W / 2, top + size * 0.8 + 12 + i * 27, label(u), "middle", u.length > 22 ? 17 : 21));
    }
  } else if (S.kind === "sides") {
    let y = 0;
    const strip = (key: string, list: Sitter[], name: string, size: number) => {
      if (!list.length) return;
      note(key, W / 2, y, told ? (he ? `${list.length} ${say(name)}` : `${name} ${list.length}`) : String(list.length), "middle", 20); y += 25;
      const per = Math.floor(W / size), rows = Math.ceil(list.length / per);
      list.forEach((p, i) => { const r = Math.floor(i / per), n = Math.min(per, list.length - r * per); svg.push(...Person(key + i, p, W / 2 + ((i % per) - (n - 1) / 2) * size, y + size * (r + 0.5), size, g)); }); y += rows * size + 8;
    };
    strip("o", S.out, S.labels.out, Math.max(25, Math.min(32, Math.floor(W / (S.out.length || 1))))); strip("g", S.gone, S.labels.gone, S.gone.length > 45 ? 17 : 24);
    note("f", W / 2 + 12, y + 4, <div style={{ display: "flex", alignItems: "baseline", marginLeft: -10 }}>{big(S.for.length, 64)}{told ? label(S.labels.for) : sign(true)}</div>, "start");
    note("a", W / 2 - 12, y + 4, <div style={{ display: "flex", alignItems: "baseline", marginRight: -10 }}>{told ? label(S.labels.against) : sign(false)}{big(S.against.length, 64)}</div>, "end"); y += 66;
    const room = H - 4 - y, half = W / 2 - 12, most = Math.max(S.for.length, S.against.length, 1); let s = 60; while (s > 10 && Math.floor(half / s) * Math.floor(room / s) < most) s -= 0.5;
    const per = Math.floor(half / s), block = (key: string, list: Sitter[], way: 1 | -1) => list.forEach((p, i) => svg.push(...Person(key + i, p, W / 2 + way * (12 + s * ((i % per) + 0.5)), H - 4 - s * (Math.floor(i / per) + 0.5), s, g)));
    block("F", S.for, 1); block("A", S.against, -1);
  } else {
    const gap = 27; let s = 44, per = 1; for (; s > 12; s -= 0.5) { per = Math.floor(W / s); if (S.groups.reduce((t, x) => t + gap + 4 + Math.ceil(x.seats.length / per) * s, 0) <= H) break; }
    let y = 0;
    S.groups.forEach(({ label: name, seats }, k) => {
      if (told) note(`t${k}`, he ? W : 0, y + 3, he ? <>{big(seats.length, 26)}{label(name)}</> : <>{label(name)}{big(seats.length, 26)}</>, he ? "end" : "start", 20); y += gap;
      seats.forEach((p, i) => { const x = s * ((i % per) + 0.5); svg.push(...Person(`${k}-${i}`, p, he ? W - x : x, y + s * (Math.floor(i / per) + 0.5), s, g)); }); y += Math.ceil(seats.length / per) * s + 4;
    });
  }
  return frame({ lang, when: words.when, title: words.title, ground: g, width: W, height: H, body: <><svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ position: "absolute", left: 0, top: 0 }}>{svg}</svg>{notes}</> });
}

/** How tall the words above a picture stand, and so how much of the 630 is left for it. */
const headOf = (lang: Lang, title: string, single?: boolean) => { const t = titleLines(title, single); return DRAWN.includes(lang) ? 34 + Math.round(t.lines.length * t.size * 1.02) + 18 : 0; };
export const roomFor = (lang: Lang, title: string, single?: boolean) => ({ width: COLUMN, height: 630 - 60 - headOf(lang, title, single) });
/** Whether the card's typefaces can write this language. */
export const canWrite = (lang: Lang) => DRAWN.includes(lang);
/** Words as the card has to be given them: Hebrew is turned around by hand. */
export const written = (lang: Lang, text: string) => (lang === "he" ? visualOrder(text) : text);
/** What every preview picture shares: a line, a title, the drawing in the middle column, the nameplate and the address. */
export async function frame({ lang, when, title: text, ground: g = GROUND.now, width: W, height: H, single, body }: { single?: boolean; lang: Lang; when: string; title: string; ground?: Ground; width: number; height: number; body: ReactNode }) {
  const he = lang === "he", sans = he ? "Frank Ruhl Libre" : "Public Sans", say = (s: string) => (he ? visualOrder(s) : s), title = titleLines(text, single);
  const lines = DRAWN.includes(lang) && (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", height: headOf(lang, text, single) }}>
      <div style={{ display: "flex", whiteSpace: "nowrap", height: 34, fontFamily: sans, fontWeight: he ? 400 : 500, fontSize: 22, lineHeight: 1.1, color: g.soft }}>{say(when)}</div>
      {title.lines.map((l, i) => <div key={i} style={{ display: "flex", whiteSpace: "nowrap", fontWeight: 700, fontSize: title.size, lineHeight: 1.02, letterSpacing: he ? 0 : "-0.01em" }}>{say(l)}</div>)}
    </div>
  );
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", position: "relative", background: g.bg, color: g.ink, paddingTop: 32, fontFamily: "Frank Ruhl Libre" }}>
      {lines}
      <div style={{ display: "flex", position: "relative", width: W, height: H }}>{body}</div>
      <div style={{ display: "flex", position: "absolute", left: 40, bottom: 32, background: GROUND.now.bg }}><OgNameplate scale={0.8} /></div>
      <div style={{ display: "flex", position: "absolute", right: 40, bottom: 34, fontFamily: "Public Sans", fontWeight: 600, fontSize: 23 }}>israelvotes.org</div>
    </div>,
    { ...SIZE, fonts: await ogFonts(), headers: { "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400" } },
  );
}

const HOME: Partial<Record<Lang, { title: string; when: (d: string) => string }>> = {
  en: { title: "Will Israel’s government last?", when: (d) => `As of ${d}` }, he: { title: "האם ממשלת ישראל תחזיק מעמד?", when: (d) => `נכון ל־${d}` },
  de: { title: "Hält Israels Regierung?", when: (d) => `Stand: ${d}` }, fr: { title: "Le gouvernement israélien va-t-il durer ?", when: (d) => `Au ${d}` },
};
/** The home page's picture, which the pages without one of their own share: today's 120 seats under the question the page opens on. */
export function homePicture(lang: Lang, today: string) {
  const D = hallData(lang, today), stop = D.stops.find((s) => s.kind === "now")!, words = HOME[lang] ?? HOME.en!, roles = GOV_GRAPHICS[lang].roles;
  return momentPicture(D, { stop, issue: null, signed: false, branch: 0 }, lang, { title: words.title, when: words.when(mediumDate(g0.checked, lang)), under: (["coalition", "support"] as const).map((r) => `${roles[r]}: ${seatsOf(r)}`) });
}

/** The Coalition Builder's picture: the government's own seats against the line at 61, and the question. A line-up someone sends shows its own seats. */
export function builderPicture(lang: Lang, today: string, sent?: { cabinet: string[]; support: string[] }) {
  const D = hallData(lang, today), now = D.stops.find((s) => s.kind === "now")!, roles = GOV_GRAPHICS[lang].roles, [name, question] = pageText(lang)(metaOn("/coalition-builder", today).title).split(/\s*[:：]\s*/);
  const at = (id: string, r: string) => (sent ? (sent.cabinet.includes(id) ? "c" : sent.support.includes(id) ? "s" : "o") : r === "coalition" ? "c" : "o") as "c" | "s" | "o";
  const parts = Object.entries(D.party).map(([id, p]) => [id, p.n, p.k, at(id, p.r)] as [string, string, number, "c" | "s" | "o"]);
  const co = parts.filter((p) => p[3] === "c").reduce((n, p) => n + p[2], 0), more = parts.filter((p) => p[3] === "s").reduce((n, p) => n + p[2], 0);
  return momentPicture(D, { stop: { ...now, kind: "gov", co, parts }, issue: null, signed: false, branch: 0 }, lang, { when: name, title: (sent && SENT_LINE_UP[lang]) || question[0].toUpperCase() + question.slice(1), under: [roles.coalition, ...(more ? [`${roles.support}: ${more}`] : [])] });
}
const SENT_LINE_UP: Partial<Record<Lang, string>> = { en: "Could these parties govern together?", he: "האם המפלגות האלה יכולות למשול יחד?", de: "Könnten diese Parteien zusammen regieren?", fr: "Ces partis pourraient-ils gouverner ensemble ?" };
