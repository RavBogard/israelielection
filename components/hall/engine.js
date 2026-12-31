import { COLOR, mix, ORDER, ORDER_21 } from "@/lib/hall/colors";
import { findMoment, mixQuery, momentSlug, readMix } from "@/lib/hall/moments";
import { countShare } from "@/lib/usage";

/**
 * The hall of 120 on the home page. One number, `pos`, says where in time the reader is; the strip, the words and all
 * 120 figures read it, so everything moves with the finger. Plain canvas and DOM: React draws the frame around it
 * (LivingHall.tsx) and never touches the inside. Data and words come from lib/hall/build.ts.
 * @param {HTMLElement} root @param {import("@/lib/hall/build").HallData} D @param {string} home this edition's home page
 * @param {{ start: string, site: string } | null} [guest] inside a widget on someone else's page: the moment to open on, and the address of this site. There it leaves the frame's address alone, and every link opens outside the frame.
 * @returns {() => void} takes it all down again
 */
export function mountHall(root, D, home, guest = null) {
const $ = (i) => root.querySelector("#hall-" + i), box = root.firstElementChild, T = D.words, dir = D.rtl ? -1 : 1, ac = new AbortController(), { signal } = ac;
const on = (el, ev, fn, opt) => el.addEventListener(ev, fn, { signal, ...opt });
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt() + ";"), fill = (s, ...v) => s.replace(/\{(\d)\}/g, (m, i) => v[i] ?? m);
const still = matchMedia("(prefers-reduced-motion:reduce)").matches;
let gone = false;
// A party that carries on under another name keeps its people when time moves.
const KIN = { dem: "labor", "yesh-atid": "ya", byachad: "ya", nrp: "rz", yamina: "rz", nh: "likud", zehut: "rz", bennett: "ya", unk2: "unk" }, kin = (p) => KIN[p] || p;
/** The ground says when: dusk is the past, the page's own paper is now, open sky is what has not happened. */
const LIGHT = { past: { bg: "#2a1a2c", ink: "#fbf4ec", dark: 1 }, now: { bg: "#f6f5f1", ink: "#000000" }, maybe: { bg: "#d9e8f6", ink: "#0c1b2c" }, "now-d": { bg: "#121210", ink: "#ffffff", dark: 1 }, "maybe-d": { bg: "#13273b", ink: "#eaf3fc", dark: 1 } };
const night = matchMedia("(prefers-color-scheme:dark)"), isDark = () => { const p = document.documentElement.dataset.theme; return p ? p == "dark" : night.matches; };
const REB = new Set(D.rebels), inCoalition = (p) => D.party[p]?.r == "coalition";
const now = D.stops.find((s) => s.id == "now"), nowI = D.stops.indexOf(now), N = D.stops.length;
const buzz = (n) => { try { if (!opening) navigator.vibrate?.(n); } catch {} };

/* ---------- the view: one description of where 120 people stand ---------- */
let V = { stop: now, issue: null, signed: false, test: "budget", side: {}, branch: 0, focus: null }, W = 0, H = 0, light = "now", ink = "#000", roles = [], marks = [], hall = [], mode = "hall", opening = false;
const unitOf = (m) => (REB.has(m.m) ? "rebels" : m.p);
const people = now.seats.map(([k, m, p]) => ({ k, m, p }));

/** Five horseshoe rows, as in the real chamber. Seat 0 is at the foot of the right-hand leg; the 61st is just past the top. */
function horseshoe() {
  const pad = 16, R = Math.min(W / 2 - pad, H - pad - 8), leg = Math.max(0, Math.min(H - R - pad - 14, R * 1.05)), cx = W / 2, cy = pad + R, rows = 5, r = [...Array(rows)].map((_, i) => R * (.47 + .53 * i / (rows - 1))), len = r.map((q) => Math.PI * q + 2 * leg), sum = len.reduce((a, b) => a + b);
  const n = len.map((l) => 2 * Math.round(60 * l / sum)); n[rows - 1] += 120 - n.reduce((a, b) => a + b);
  const g = Math.min(R * .53 / (rows - 1), sum / 120) * 1.02, out = [];
  r.forEach((q, i) => { for (let j = 0; j < n[i]; j++) {
    const t = (j + .5) / n[i], d = t * len[i]; let x, y;
    if (d < leg) { x = cx + q; y = cy + leg - d; } else if (d > leg + Math.PI * q) { x = cx - q; y = cy + d - leg - Math.PI * q; } else { const a = (d - leg) / q; x = cx + q * Math.cos(a); y = cy - q * Math.sin(a); }
    out.push({ x, y, t, q, s: g * (.9 + .14 * y / H) });
  } });
  out.sort((a, b) => a.t - b.t || a.q - b.q); return Object.assign(out, { cy, in: r[0], g });
}
const biggest = (w, h, n, max) => { for (let g = max; g > 7; g -= .5) if (Math.floor(w / g) * Math.floor(h / g) >= n) return g; return 7; };
/** People in rows inside a box, filled from the aisle outward and the front row back. */
function block(list, x0, w, yb, g, way) { const c = Math.max(1, Math.floor(w / g)); list.forEach((m, i) => { const a = i % c, b = Math.floor(i / c); Object.assign(m, { x: way > 0 ? x0 + g * (a + .5) : x0 + w - g * (a + .5), y: yb - g * (b + .5), s: g * 1.02, style: m.style || "solid" }); }); }
function row(list, y, g, style) { const c = Math.max(1, Math.floor((W - 24) / g)), rows = Math.ceil(list.length / c); list.forEach((m, i) => { const b = Math.floor(i / c), n = Math.min(c, list.length - b * c); Object.assign(m, { x: W / 2 + (i % c - (n - 1) / 2) * g, y: y + g * (b + .5), s: g * 1.02, style: m.style || style }); }); return rows * g; }
/** Two crowds across an aisle: for on the right, against on the left, whoever did neither above them. */
function sides({ f, a, out = [], gone = [], lf = T.for, la = T.against, lo = T.abstained, lg = T.none, foot = 0, zone = 0 }) {
  marks = []; let y = 4; const above = (l, list, g, st) => { if (!list.length) return; marks.push({ x: W / 2, y, c: 1, h: `${esc(l)} <b>${list.length}</b>` }); y += 18; y += row(list, y, g, st) + 6; };
  if (zone) { marks.push({ x: W / 2, y, c: 1, h: `${esc(lo)} <b>${out.length}</b>` }); row(out, y + 20, biggest(W - 24, zone - 24, out.length || 1, 22), "soft"); y = zone; } else above(lo, out, 20, "soft");
  above(lg, gone, gone.length > 45 ? 12 : 14, "ghost");
  const ny = y; y += 48; const yb = H - foot - 6, bw = Math.min(W / 2 - 22, Math.max(170, (yb - y) * 1.1)), g = biggest(bw, yb - y, Math.max(f.length, a.length), 46);
  block(f, W / 2 + 8, bw, yb, g, 1); block(a, W / 2 - 8 - bw, bw, yb, g, -1);
  marks.push({ x: W / 2 + 8, y: ny, big: 1, live: "f", h: `<b></b><span>${esc(lf)}</span>` }, { r: W / 2 + 8, y: ny, big: 1, live: "a", back: 1, h: `<b></b><span>${esc(la)}</span>` }); mode = "floor"; return [...f, ...a, ...out, ...gone];
}
function seated(list) { mode = "hall"; marks = []; list.forEach((m, i) => Object.assign(m, hall[i], { style: m.style || "soft" })); return list; }

const byParty = (a, b) => ORDER.indexOf(a.p) - ORDER.indexOf(b.p) || b.ring - a.ring;
const foot = () => (box.clientHeight < 610 ? 60 : 80), top = () => Math.max(66, H * .17);
function build() {
  hall = horseshoe(); const s = V.stop; let L;
  if (V.issue) {
    const I = V.issue, all = people.map((m) => ({ ...m, ring: 0 })).sort(byParty);
    if (V.signed) return sides({ f: all.filter((m) => inCoalition(m.p)), a: all.filter((m) => !inCoalition(m.p)).map((m) => ({ ...m, style: "soft" })), lf: T.signed, la: T.notSigned, foot: 52 });
    const G = [...I.stances.map(([id, l]) => [l, all.filter((m) => I.pos[m.p].stance == id)]), [T.unsaid, all.filter((m) => !I.pos[m.p].stance).map((m) => ({ ...m, style: "ghost" }))]].filter((g) => g[1].length);
    const h = H - 58; let g = 26, c; for (; g > 8; g -= .5) { c = Math.floor((W - 28) / g); if (G.reduce((t, x) => t + 20 + Math.ceil(x[1].length / c) * g + 3, 0) <= h) break; }
    marks = []; let y = 0; for (const [l, list] of G) { marks.push({ [dir > 0 ? "x" : "r"]: 16, y, h: `${esc(l)} <b>${list.length}</b>` }); y += 20; list.forEach((m, i) => { const x = 14 + g * (i % c + .5); Object.assign(m, { x: dir > 0 ? x : W - x, y: y + g * (Math.floor(i / c) + .5), s: g * 1.02, style: m.style || "solid" }); }); y += Math.ceil(list.length / c) * g + 3; }
    mode = "floor"; return G.flatMap((x) => x[1]);
  }
  if (s.kind == "gov") { const o = { c: 0, s: 1, o: 2 }; L = []; s.parts.slice().sort((a, b) => o[a[3]] - o[b[3]]).forEach(([p, n, k, r]) => { for (let i = 0; i < k; i++) L.push({ p, name: n, r, style: r == "c" || s.co == null ? "solid" : r == "s" ? "half" : "soft" }); }); return seated(L); }
  if (s.kind == "now") { L = people.map((m) => { const r = { coalition: "c", support: "s" }[D.party[m.p].r] || "o"; return { ...m, r, style: { c: "solid", s: "half", o: "soft" }[r] }; }); return seated(L.sort(byParty)); }
  if (s.kind == "vote") {
    const seq = s.old ? ORDER_21 : ORDER; L = s.seats.map(([k, m, p, c, ring]) => ({ k: k < 0 ? null : k, m, p, c, ring: ring || +(!!s.need61 && c == "f" && inCoalition(p)) })).sort((a, b) => b.ring - a.ring || seq.indexOf(a.p) - seq.indexOf(b.p));
    const q = (c) => L.filter((m) => m.c == c); return sides({ f: q("f"), a: q("a"), out: q("b"), gone: [...q("p"), ...q("n")], lg: q("p").length ? T.presentOrNone : T.none });
  }
  if (s.kind == "total") { const mk = (n, c) => [...Array(n)].map(() => ({ p: "none", c })), [f, a] = s.counts; return sides({ f: mk(f, "f"), a: mk(a, "a"), gone: mk(120 - f - a, "n"), lg: T.notCounted }); }
  if (s.kind == "what") {
    L = people.map((m) => ({ ...m, ring: +s.hinge.includes(unitOf(m)), style: V.side[unitOf(m)] != D.base[V.test][unitOf(m)] ? "half" : undefined })).sort(byParty); const q = (c) => L.filter((m) => V.side[unitOf(m)] == c);
    return sides({ f: q("for"), a: q("against"), out: q("abstain"), lo: T.out, lf: V.test == "budget" ? T.for : T.dissolve, foot: foot(), zone: top() });
  }
  if (s.kind == "road") return seated(people.map((m) => { const h = REB.has(m.m) || m.p == "raam" || m.p == "utj"; return { ...m, r: h ? "h" : "o", style: h ? "solid" : "soft", ring: 0 }; }).sort(byParty));
  mode = "hall"; marks = []; return people.map((m, i) => ({ ...m, style: "solid", x: W / 2 + (i % 2 ? 1 : -1) * (20 + i * 37 % 60), y: H + 60 + i % 5 * 20, s: hall.g, leave: 1 }));
}
const choose = (s, i) => { V.test = s.test; V.side = { ...s.forks[i].side }; V.branch = i; };
const tallyOf = (v, c) => people.filter((m) => v[unitOf(m)] == c).length, count = (c) => tallyOf(V.side, c);
const win = () => (V.test == "budget" ? count("for") > count("against") : count("for") >= 61);

/* ---------- 120 walkers ---------- */
const A = [...Array(120)].map((_, i) => ({ i, x: 0, y: 0, s: 18, vx: 0, vy: 0, al: 0, role: null, look: null, old: null, k: 1, wait: 0, ph: i * 1.7 }));
let t0 = 0, running = false, drag = null;
/** Same seat first, then same party, then whoever is nearest: people keep their place in the story and walk as little as they can. */
function cast(next, at = (a) => a) {
  const free = new Set(A), left = [], rest = [], give = (a, m) => { free.delete(a); a.next = m; }, held = new Map(A.filter((a) => a.role?.k != null).map((a) => [a.role.k, a]));
  for (const m of next) { const a = m.k != null && held.get(m.k); if (a && free.has(a)) give(a, m); else left.push(m); }
  const near = (m, ok) => { let b = null, d = 1 / 0; for (const a of free) if (!ok || ok(a)) { const o = at(a), e = (o.x - m.x) ** 2 + (o.y - m.y) ** 2; if (e < d) { d = e; b = a; } } return b; };
  for (const m of left) { const a = near(m, (x) => x.role && kin(x.role.p) == kin(m.p)); if (a) give(a, m); else rest.push(m); }
  for (const m of rest) give(near(m), m);
}
function setEra() { const e = V.issue ? "now" : V.stop.era; root.dataset.era = e; light = e != "past" && isDark() ? e + "-d" : e; ink = LIGHT[light].ink; }
function dress(a) { const l = `${COLOR[a.role.p] || COLOR.none}|${a.role.style}|${light}`; if (l != a.look) { a.old = a.look; a.look = l; a.k = a.old ? 0 : 1; } }
function go(first) {
  box.classList.toggle("issue", !!V.issue); if (!first) $("hint").hidden = true; setEra(); seg = null; goal = null; vel = 0; pos = D.stops.indexOf(V.stop);
  if (!W) return; roles = build(); cast(roles);
  for (const a of A) { const m = a.role = a.next; dress(a); const d = Math.hypot(a.x - m.x, a.y - m.y); a.wait = still || d < 2 ? 0 : Math.min(260, a.i * 61 % 100 * 1.6 + d * .15); if (still) Object.assign(a, { x: m.x, y: m.y, s: m.s, k: 1, al: m.leave ? 0 : 1 }); }
  if (first && !still && V.stop == now) enter();
  paint(); wake();
}
/** The opening: everyone comes in by the door at the foot of the hall. The coalition sits, then the outside support carries it past 61, then the rest. */
function enter() {
  opening = true; let c = 0, s = 0, o = 0;
  for (const a of [...A].sort((a, b) => roles.indexOf(a.role) - roles.indexOf(b.role))) { const r = a.role.r; Object.assign(a, { x: W / 2 + (a.i % 7 - 3) * 9, y: H + 30 + a.i % 5 * 8, vx: 0, vy: -120, al: 0, wait: r == "c" ? 200 + c++ * 26 : r == "s" ? 2150 + s++ * 95 : 2950 + o++ * 13 }); }
}
const sprites = new Map(); let dpr = 1;
function sprite(key) {
  let c = sprites.get(key); if (c) return c;
  const [col, st, er] = key.split("|"), { bg, dark } = LIGHT[er], n = Math.ceil(56 * dpr); c = document.createElement("canvas"); c.width = c.height = n; const g = c.getContext("2d"); g.scale(n, n); g.translate(.5, .52);
  const base = dark ? mix(col, "#ffffff", .2) : col, edge = dark ? mix(col, "#ffffff", .42) : mix(col, "#000000", .22);
  const body = () => { g.beginPath(); g.moveTo(-.4, .4); g.bezierCurveTo(-.44, .02, -.24, -.03, 0, -.03); g.bezierCurveTo(.24, -.03, .44, .02, .4, .4); g.quadraticCurveTo(0, .47, -.4, .4); g.closePath(); }, head = () => { g.beginPath(); g.arc(0, -.2, .2, 0, 7); };
  g.lineWidth = .045; g.lineJoin = "round";
  if (st == "ghost") { g.globalAlpha = .75; g.strokeStyle = dark ? "#b9a7b8" : mix(col, bg, .35); g.fillStyle = mix(col, bg, .86); body(); g.fill(); g.stroke(); head(); g.fill(); g.stroke(); }
  else {
    const f = st == "soft" ? mix(base, bg, .62) : st == "half" ? mix(base, bg, .72) : base, h = st == "soft" ? mix(base, bg, .5) : st == "half" ? base : mix(base, "#ffffff", .3);
    g.strokeStyle = st == "solid" ? edge : mix(edge, bg, st == "soft" ? .4 : 0); if (st == "half") g.lineWidth = .07; g.fillStyle = f; body(); g.fill(); g.stroke(); g.fillStyle = h; head(); g.fill(); g.lineWidth = .045; g.stroke();
  }
  sprites.set(key, c); return c;
}
const cv = $("floor"), cx = cv.getContext("2d"), font = getComputedStyle(root).fontFamily; let benches = 0, shown = null, lineHit = 0;
function wake() { if (!running && !gone) { running = true; t0 = performance.now(); requestAnimationFrame(frame); } }
function frame(t) {
  if (gone) return;
  const dt = Math.min(.033, Math.max(0, (t - t0) / 1000)); t0 = t; let busy = slide(dt) || !!drag; const f = seg ? Math.max(0, Math.min(1, pos - seg.i)) : 0;
  cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
  const bt = mode == "hall" ? 1 : 0; benches += (bt - benches) * (still ? 1 : Math.min(1, dt * 7)); if (Math.abs(bt - benches) > .01) busy = true;
  if (benches > .02) {
    cx.globalAlpha = benches * (V.stop.kind == "empty" ? .34 : .13); cx.fillStyle = ink; for (const h of hall) { cx.beginPath(); cx.ellipse(h.x, h.y + h.s * .36, h.s * .36, h.s * .13, 0, 0, 7); cx.fill(); }
    if (V.stop.kind != "empty") { const y = hall.cy - hall.in + hall.g * .75; cx.globalAlpha = benches; cx.strokeStyle = ink; cx.lineWidth = 2 + lineHit * 3; cx.beginPath(); cx.moveTo(W / 2, 2); cx.lineTo(W / 2, y); cx.stroke(); cx.font = "700 14px " + font; cx.textAlign = "center"; cx.fillText("61", W / 2, y + 16); }
  }
  lineHit *= .92;
  for (const a of A) {
    const m = a.role; if (!m) continue;
    if (a.wait > 0) { a.wait -= dt * 1000; busy = true; }
    else {
      let gx = a.tx ?? m.x, gy = a.ty ?? m.y, gs = m.s;
      if (seg) { const u = still ? +(f >= .5) : ease(f * 1.4 - a.i * 61 % 100 * .004), p = a.lo, q = a.hi; gx = p.x + (q.x - p.x) * u; gy = p.y + (q.y - p.y) * u; gs = p.s + (q.s - p.s) * u; }
      const k = a.pull || (opening ? 46 : seg ? 260 : 78), z = 2 * Math.sqrt(k) * .9; a.vx += (gx - a.x) * k * dt - a.vx * z * dt; a.vy += (gy - a.y) * k * dt - a.vy * z * dt; a.x += a.vx * dt; a.y += a.vy * dt; if (still && !drag) { a.x = gx; a.y = gy; a.vx = a.vy = 0; }
      const al = m.leave ? (a.y > H - 20 ? 0 : 1) : 1; a.al += (al - a.al) * Math.min(1, dt * 9); a.s += ((focusOn(m) ? gs * 1.13 : gs) - a.s) * Math.min(1, dt * 8);
      if (Math.abs(a.vx) + Math.abs(a.vy) > 1.5 || Math.abs(a.x - gx) + Math.abs(a.y - gy) > .5 || Math.abs(al - a.al) > .02) busy = true;
    }
    if (a.k < 1) { a.k = Math.min(1, a.k + dt * 3.2); busy = true; }
    const dim = V.focus && !focusOn(m) ? .2 : 1; a.dim = (a.dim ?? 1) + (dim - (a.dim ?? 1)) * Math.min(1, dt * 9); if (Math.abs(dim - a.dim) > .02) busy = true;
  }
  for (const a of [...A].sort((p, q) => p.y - q.y)) {
    if (!a.role || a.al < .02) continue;
    const w = Math.min(1, Math.hypot(a.vx, a.vy) / 160), hop = Math.abs(Math.sin(t * .013 + a.ph)) * w * a.s * .26, s = a.s * 1.12, al = a.al * a.dim;
    cx.globalAlpha = al * .2; cx.fillStyle = "#000"; cx.beginPath(); cx.ellipse(a.x, a.y + s * .4, Math.max(0, s * .34 * (1 - hop / s)), s * .1, 0, 0, 7); cx.fill();
    const put = (k, o) => { if (!k || o <= 0) return; cx.globalAlpha = al * o; cx.drawImage(sprite(k), a.x - s / 2, a.y - s / 2 - hop, s, s); }; if (a.k < 1) put(a.old, 1 - a.k * a.k); put(a.look, a.k < 1 ? Math.min(1, a.k * 1.6) : 1);
    if (a.role.ring) { cx.globalAlpha = al; cx.strokeStyle = ink; cx.lineWidth = 2; cx.beginPath(); cx.arc(a.x, a.y - hop, s * .49, 0, 7); cx.stroke(); }
  }
  cx.globalAlpha = 1; tally(); if (opening && !busy) opening = false;
  if (busy) requestAnimationFrame(frame); else running = false;
}
const focusOn = (m) => V.focus && (V.focus == "rebels" ? REB.has(m.m) : m.p == V.focus);
const backers = Object.keys(D.party).filter((p) => D.party[p].r == "support");
/** The number on the floor is whoever has actually arrived. */
function tally() {
  const here = (a) => a.wait <= 0 && Math.abs(a.x - a.role.x) < a.s * .8 && Math.abs(a.y - a.role.y) < a.s * .8, s = V.stop; let n = 0, f = 0, g = 0;
  for (const a of A) { const m = a.role; if (!m || (drag && a.tx != null) || !here(a)) continue; if (mode == "hall") { if (s.kind == "road" ? m.r == "h" : m.r == "c" || (m.r == "s" && s.kind == "now")) n++; } else { if (m.gside == "f") f++; if (m.gside == "a") g++; } }
  if (mode == "hall" && (s.co != null || s.kind == "road") && n !== shown) { if (shown != null && shown < 61 && n >= 61) { lineHit = 1; buzz(18); $("num").classList.remove("over"); void $("num").offsetWidth; $("num").classList.add("over"); } shown = n; $("num").textContent = n; }
  root.querySelectorAll("[data-live]").forEach((e) => { const v = String(e.dataset.live == "f" ? f : g); if (e.firstChild.textContent !== v) e.firstChild.textContent = v; });
}

/* ---------- words around the hall ---------- */
let lastWords = $("title").textContent + $("sub").textContent, lastPast = 0;
const outcome = (s, v) => { const f = tallyOf(v, "for"), a = tallyOf(v, "against"); return s.test == "budget" ? fill(f > a ? T.passes : T.fails, f, a) : fill(T.needs, f); };
const press1 = (d, onNow, h) => `<button type="button" ${d} aria-pressed="${!!onNow}">${h}</button>`, dot = (p) => `<span class="dot" style="--c:${COLOR[p] || COLOR.none}"></span>`;
const label = (m) => m.name || V.stop.names?.[m.p] || D.party[m.p]?.n || m.p;
function paint() {
  const s = V.stop, I = V.issue, what = s.kind == "what" && !I, inRows = mode == "hall";
  for (const m of roles) m.gside = null;
  if (mode == "floor" && (V.signed || !I)) { const y = marks.find((m) => m.live)?.y ?? 0; for (const m of roles) if (m.y > y + 40 && m.style != "ghost") m.gside = m.x > W / 2 ? "f" : "a"; }
  let when = s.when, t = s.t, sub = s.s, html;
  if (I) { when = V.signed ? T.signedTab : T.said; t = I.ask; sub = V.signed ? I.signed : I.said; }
  $("why").textContent = W < 500 || s.era == "maybe" ? T.why : T.whyLong;
  if (what) { const f = count("for"), a = count("against"), say = s.forks[V.branch]?.text || (V.test == "budget" ? fill(win() ? T.minePasses : T.mineFails, f, a) : fill(win() ? T.mineEnough : T.mineShort, f)); html = `${esc(sub)} <b>${esc(say)}</b>`; sub += " " + say; }
  $("when").textContent = when;
  if (t + sub != lastWords) { const same = $("title").textContent == t; $("title").textContent = t; if (html) $("sub").innerHTML = html; else $("sub").textContent = sub; $("words").classList.remove("in"); if (!seg && !same) { void $("words").offsetWidth; $("words").classList.add("in"); } lastWords = t + sub; }
  // Some languages need a line more than English: the words shrink a step rather than run onto the seats.
  const words = $("words"), low = $("sub"); words.classList.remove("tight"); if (low.offsetTop + low.offsetHeight > words.clientHeight) words.classList.add("tight");
  const si = D.stops.indexOf(s); if (si < nowI) lastPast = si;
  root.querySelectorAll("#hall-eras button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.e == (si < nowI ? "past" : si > nowI ? "maybe" : "now")));
  cv.setAttribute("aria-label", `${t}. ${sub}`);
  $("marks").innerHTML = marks.map((m) => `<div class="mk${m.big ? " big" : ""}${m.back ? " back" : ""}${m.c ? " mid" : ""}"${m.live ? ` data-live="${m.live}"` : ""} style="top:${m.y}px;${m.r ? `right:${m.r}px` : `left:${m.x}px`}">${m.h}</div>`).join("") + (what ? zones().map((z) => `<div class="zone" data-z="${z.v}" style="left:${z.x}px;top:${z.y}px;width:${z.w}px;height:${z.h}px"></div>`).join("") : "");
  const mid = $("mid"), num = $("num"), numl = $("numl"); mid.style.visibility = inRows ? "" : "hidden";
  if (inRows) {
    if (s.kind == "road") numl.textContent = T.watch;
    else if (s.kind == "now") numl.textContent = `${s.co} ${T.inGov}` + backers.map((p) => "\n" + fill(T.from, D.party[p].k, D.party[p].n)).join("");
    else if (s.co == null) { shown = null; num.textContent = s.kind == "empty" ? "0" : ""; numl.textContent = s.kind == "empty" ? T.electionOn : T.noGov; }
    else { const k = s.parts.filter((p) => p[3] == "s").reduce((a, p) => a + p[2], 0); numl.textContent = T.inGov + (k ? "\n" + fill(T.backing, k) : ""); }
    // The number sits in the well of the horseshoe, under the 61 on the line and clear of the floor.
    const from = hall.cy - hall.in + hall.g * .75 + 24, room = H - from - 6, big = Math.min(120, hall.in * 1.02, H * .24); num.style.fontSize = big + "px";
    const over = mid.offsetHeight - room; if (over > 0) num.style.fontSize = Math.max(34, big - over / .86) + "px";
    const half = mid.offsetHeight / 2; mid.style.left = W / 2 + "px"; mid.style.top = Math.max(from + half, Math.min(hall.cy + (H - hall.cy) * .22 + 4, H - half - 6)) + "px";
  }
  const sw = $("switch"); sw.hidden = !(I || what); sw.classList.toggle("fork", what);
  sw.innerHTML = I ? press1('data-sg="0"', !V.signed, esc(T.said)) + press1('data-sg="1"', V.signed, esc(T.signedTab)) : what ? `<p>${esc(fill(T.circled, s.circled))}</p>` + s.forks.map((k, i) => press1(`data-fk="${i}"`, V.branch == i, `${esc(k.label)}<small>${esc(outcome(s, k.side))}</small>`)).join("") : "";
  const seen = new Map(); for (const m of roles) if (m.p != "none" && s.kind != "empty") seen.set(m.p, [label(m), (seen.get(m.p)?.[1] || 0) + 1]);
  const chips = (what ? press1('data-p="rebels"', V.focus == "rebels", dot("none") + esc(T.rebels)) : "") + [...seen].sort((a, b) => b[1][1] - a[1][1]).map(([p, [n, k]]) => press1(`data-p="${p}"`, V.focus == p, `${dot(p)}${esc(n)} <b>${k}</b>`)).join("");
  if (chips != paint.chips) $("chips").innerHTML = paint.chips = chips;
  const us = !guest && (I ? I.us : s.us), box2 = $("us"); box2.hidden = !us;
  if (us) box2.innerHTML = `<h2>If you’re American</h2><p>${esc(us.text)}</p><small>${us.src.map(([n, u]) => link(u, n)).join("; ")}</small><a class="more" href="${esc(us.more)}">More for Americans</a>`;
  mark(si); sync();
}
const zones = () => { const z = top(), b = foot(); return [{ v: "abstain", x: 8, y: 0, w: W - 16, h: z - 4 }, { v: "against", x: 8, y: z, w: W / 2 - 12, h: H - b - z }, { v: "for", x: W / 2 + 4, y: z, w: W / 2 - 12, h: H - b - z }]; };
const zoneAt = (x, y) => (y < top() ? "abstain" : x > W / 2 ? "for" : "against");

/* ---------- touch: swipe moves time, hold picks up, tap opens, and an up or down stroke still scrolls the page ---------- */
let press = null, hot = null;
const at = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
const nearest = (x, y, max = 30) => { let b = null, d = max * max; for (const a of A) { if (a.al < .5) continue; const e = (a.x - x) ** 2 + (a.y - y) ** 2; if (e < d) { d = e; b = a; } } return b; };
function tip(x, y, h) { const t = $("tip"); t.hidden = !h; if (!h) return; t.innerHTML = h; const w = t.offsetWidth / 2 + 6; t.style.left = Math.max(w, Math.min(W - w, x)) + "px"; t.style.top = Math.max(46, y - 20) + "px"; }
const tipOn = (a, h) => tip(a?.x, a ? a.y - 8 : 0, a && h(a.role));
const CAST = { f: T.votedFor, a: T.votedAgainst, b: T.didAbstain, p: T.didNot, n: T.noRecord }, moving = () => V.stop.kind == "what" && !V.issue;
const who = (m) => (m.m && D.members[m.m] ? `${esc(D.members[m.m].n)}<small>${esc(label(m))}${m.c ? " · " + esc(CAST[m.c]) : ""}</small>` : m.p == "none" ? esc(T.noName) : esc(label(m)) + (m.c ? `<small>${esc(CAST[m.c])}</small>` : ""));
const unitName = (u) => (u == "rebels" ? T.rebels : D.party[u].n);
on(cv, "pointerdown", (e) => {
  if (e.button || press) return; const [x, y] = at(e), me = press = { x, y, a: nearest(x, y), moved: false, mouse: e.pointerType == "mouse" }; if (moving()) me.unit = me.a && unitOf(me.a.role);
  setTimeout(() => { if (press != me || me.moved || gone) return; me.hold = true; try { cv.setPointerCapture(e.pointerId); } catch {} if (me.unit) lift(me.x, me.y); else if (me.a) { hot = me.a; buzz(6); tipOn(me.a, who); } }, 220);
});
on(cv, "pointermove", (e) => {
  const [x, y] = at(e);
  if (!press) { if (e.pointerType == "mouse") { const a = nearest(x, y, 18); cv.style.cursor = a ? "pointer" : ""; tipOn(a, moving() ? (m) => esc(unitName(unitOf(m))) : who); } return; }
  if (!press.moved && Math.hypot(x - press.x, y - press.y) < 7) return; press.moved = true;
  if (press.unit) { if (press.mouse) press.hold = true; if (press.hold) lift(x, y); } else if (press.hold) { const a = nearest(x, y); if (a != hot) { hot = a; if (a) buzz(3); } tipOn(a, who); }
});
// The browser scrolls the page on an up or down stroke (touch-action: pan-y) unless something is being held.
on(cv, "touchmove", (e) => { if (press?.hold) e.preventDefault(); }, { passive: false });
on(cv, "contextmenu", (e) => { if (press && !press.mouse) e.preventDefault(); });
/** Pick a party up and carry it. The group rides above the finger, so the thumb never hides it. */
function lift(x, y) {
  if (!drag) { drag = { u: press.unit, list: A.filter((a) => unitOf(a.role) == press.unit) }; buzz(12); }
  drag.list.forEach((a, i) => { const r = a.s * .62 * Math.sqrt(i + .4), q = i * 2.4; a.tx = x + r * Math.cos(q); a.ty = y - 34 + r * Math.sin(q) * .8; a.pull = 260 - i * 4; a.wait = 0; });
  const z = zoneAt(x, y); if (z != drag.z) { drag.z = z; buzz(5); root.querySelectorAll(".zone").forEach((q) => q.classList.toggle("on", q.dataset.z == z)); }
  tip(x, y - 34 - drag.list[0].s * .62 * Math.sqrt(drag.list.length) - 10, `${esc(unitName(drag.u))}<small>${esc({ for: V.test == "budget" ? T.for : T.dissolve, against: T.against, abstain: T.out }[z])}</small>`); wake();
}
const release = (e) => {
  const p = press, up = e.type == "pointerup"; press = null; hot = null; tip();
  if (drag) { const d = drag; drag = null; d.list.forEach((a) => { delete a.tx; delete a.ty; delete a.pull; }); root.querySelectorAll(".zone").forEach((q) => q.classList.remove("on")); if (up && !p.moved) unitSheet(d.u); else if (up && d.z != V.side[d.u]) move(d.u, d.z); wake(); return; }
  if (!p || p.moved || p.hold || !p.a || !up) return;
  if (p.unit) unitSheet(p.unit); else if (p.a.role.m) memberSheet(p.a.role); else if (p.a.role.p != "none") focusParty(p.a.role.p);
};
on(cv, "pointerup", release); on(cv, "pointercancel", release); on(cv, "pointerleave", () => { if (!press) tip(); });
function move(u, z) { const before = win(); V.side = { ...V.side, [u]: z }; V.branch = V.stop.forks.findIndex((k) => Object.keys(k.side).every((q) => k.side[q] == V.side[q])); buzz(before != win() ? [20, 40, 30] : 10); go(); }

/* ---------- the sheet ---------- */
const sheet = $("sheet"), isOpen = () => sheet.classList.contains("on"); let back = null, opened = 0;
function open(h, low) { opened = performance.now(); sheet.classList.toggle("low", !!low); if (!isOpen()) back = document.activeElement; $("body").innerHTML = h; sheet.inert = false; sheet.classList.add("on"); sheet.scrollTop = 0; $("veil").hidden = false; sheet.focus({ preventScroll: true }); }
function shut() { if (!isOpen()) return; sheet.classList.remove("on"); sheet.inert = true; $("veil").hidden = true; if (V.focus) { V.focus = null; paint(); wake(); } back?.focus?.({ preventScroll: true }); }
on($("close"), "click", shut); on($("veil"), "click", () => { if (performance.now() - opened > 400) shut(); }); // the tap that opened it also lands here as a click
on(document, "keydown", (e) => {
  if (!isOpen()) return; if (e.key == "Escape") shut();
  if (e.key == "Tab") { const f = [...sheet.querySelectorAll("button,a[href]")], a = document.activeElement; if (e.shiftKey ? a == f[0] || a == sheet : a == f.at(-1)) { e.preventDefault(); (e.shiftKey ? f.at(-1) : f[0]).focus(); } }
});
on(box, "keydown", (e) => { if (e.key != "ArrowLeft" && e.key != "ArrowRight") return; e.preventDefault(); const held = document.activeElement?.closest?.("#hall-rail"), i = D.stops.indexOf(V.stop) + (e.key == "ArrowRight" ? dir : -dir); visit(i); if (held && D.stops[i]) rail.children[i].focus({ preventScroll: true }); });
{ let y = null; on(sheet, "touchstart", (e) => { y = sheet.scrollTop <= 0 ? e.touches[0].clientY : null; }, { passive: true }); on(sheet, "touchend", (e) => { if (y != null && e.changedTouches[0].clientY - y > 90) shut(); }, { passive: true }); }
const link = (u, n) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a>`, ps = (a) => a.filter(Boolean).map((x) => `<p>${esc(x)}</p>`).join(""), h3 = (x) => `<h3>${esc(x)}</h3>`, note = (x) => `<p class="note">${esc(x)}</p>`;
const list = (a) => (a?.length ? `${h3(T.sources)}<ul class="src">${[...new Map(a.map((x) => [x[1], x])).values()].map(([n, u]) => `<li>${link(u, n)}</li>`).join("")}</ul>` : "");
const both = (b) => (b ? `<div class="ow-both">${h3("For and against")}<p>${esc(b.ask)}</p><div class="ow-two">${b.voices.map((v) => `<figure><h3>${esc(v.side)}</h3><blockquote>“${esc(v.quote)}”</blockquote><figcaption><b>${esc(v.who)}</b>, ${esc(v.role)}<br>${link(v.url, v.source)}</figcaption></figure>`).join("")}</div></div>` : "");
const line = (attrs, t, s, end = "") => `<button type="button" class="row" ${attrs}><span>${esc(t)}${s ? `<small>${esc(s)}</small>` : ""}</span>${end}</button>`;
const stance = (I, p) => { const s = I.pos[p]?.stance; return s ? I.stances.find((x) => x[0] == s)[1] : T.unsaid; };
const turns = () => D.stops.filter((q) => q.turn).map((q) => line(`data-go="${q.id}"`, q.t, q.lab)).join("");
function whySheet() {
  const s = V.stop, I = V.issue;
  if (I) return open(`<h2>${esc(I.ask)}</h2>${ps([I.said, I.signed])}${both(I.both)}${h3(T.clauses)}${I.clauses.map((c) => `<p><b>${esc(c[0])}</b><br>${esc(c[1])}</p>`).join("")}${I.soFar ? h3(T.soFar) + ps([I.soFar]) : ""}${h3(T.words)}${ORDER.filter((p) => I.pos[p]).map((p) => { const q = I.pos[p]; return `<div class="row top">${dot(p)}<span><b>${esc(D.party[p].n)}</b><small>${esc(stance(I, p))}${q.via ? " · " + esc(T.via) : ""}</small>${esc(q.text)}<small>${q.url ? link(q.url, q.source) : esc(q.source)}</small></span></div>`; }).join("")}${note(I.note)}${note(T.everySeat)}${list(I.src)}`);
  let x = "";
  if (s.kind == "vote") {
    const by = {}; s.seats.forEach(([, , p, c]) => { (by[p] ??= { f: 0, a: 0, b: 0, p: 0, n: 0 })[c]++; });
    x = h3(T.how) + Object.entries(by).sort((a, b) => b[1].f - a[1].f || a[1].a - b[1].a).map(([p, t]) => `<div class="row">${dot(p)}<span>${esc(s.names?.[p] || D.party[p].n)}<small>${[["f", T.for], ["a", T.against], ["b", T.abstained], ["p", T.present], ["n", T.none]].filter(([k]) => t[k]).map(([k, l]) => `${esc(l)}: ${t[k]}`).join(" · ")}</small></span></div>`).join("");
    const r = roles.filter((m) => m.ring && m.m); if (r.length) x += h3(T.broke) + r.map((m) => `<p>${esc(D.members[m.m].n)} · ${esc(label(m))}</p>`).join(""); x += note(T.notWhy);
  }
  if (s.kind == "gov" && !s.unknown) x = note(T.parties);
  if (s.kind == "road") x = h3(T.points) + turns();
  if (s.kind == "what") { const R = D.rules[V.test]; x = `${h3(T.answers)}${s.forks.map((k) => `<p><b>${esc(k.label)}</b><br>${esc(outcome(s, k.side))}</p>`).join("")}${h3(T.rule)}${ps([R.ask, win() ? R.pass : R.fail])}${h3(T.starts)}${ps([V.test == "budget" ? T.fromVote : T.fromBloc])}${note(T.noOdds)}`; }
  open(`<h2>${esc(s.t)}</h2>${note(s.when)}${ps([s.s, ...s.txt])}${both(s.both)}${x}${list(s.src)}`);
}
function memberSheet(m) {
  const M = D.members[m.m]; if (!M) return;
  const cur = !m.m.startsWith("x"), cast1 = { f: T.for, a: T.against, b: T.abstained, p: T.present, n: T.none }, votes = cur ? D.stops.filter((s) => s.kind == "vote" && !s.old).map((s) => [s, s.seats.find((x) => x[1] == m.m)]).filter((x) => x[1]) : [];
  open(`<h2>${esc(M.n)}</h2>${M.h ? `<p class="he" lang="he" dir="rtl">${esc(M.h)}</p>` : ""}<p>${esc(label(m))}</p>${cur ? "" : note(T.in2021)}${m.c ? `<p>${esc(V.stop.when)}: <b>${esc(CAST[m.c])}</b></p>` : ""}${votes.length ? h3(T.shown) + votes.map(([s, x]) => line(`data-go="${s.id}"`, s.t, s.when, `<b>${esc(cast1[x[3]])}</b>`)).join("") : ""}${line(`data-party="${esc(m.p)}"`, fill(T.all, label(m)), "")}${cur && M.href ? `<p class="end"><a ${guest ? `href="${esc(guest.site + M.href)}" target="_blank" rel="noopener" data-out` : `href="${esc(M.href)}"`}>${esc(T.member)}</a></p>` : ""}`, 1);
}
function focusParty(p) {
  if (p == "rebels" || moving()) return unitSheet(p);
  V.focus = p; paint(); wake(); const P = D.party[p], mine = roles.filter((m) => m.p == p); if (!mine.length) return;
  if (P && (V.issue || (V.stop.date > "2026-12-01" && !V.stop.old))) return open(`<h2>${esc(P.n)}</h2>${note(`${fill(T.seats, P.k)} · ${fill(T.led, P.l)} ${{ coalition: T.coalition, support: T.support, abstained: T.neither, opposition: T.opposition }[P.r]}`)}${ps([P.now || P.note])}${h3(T.wanted)}${D.issues.map((I) => line(`data-issue="${I.id}"`, I.ask, stance(I, p))).join("")}${list(P.src)}`, 1);
  const n = (c) => mine.filter((m) => m.c == c).length;
  open(`<h2>${esc(label(mine[0]))}</h2>${note(`${V.stop.when} · ${fill(T.seats, mine.length)}`)}${V.stop.kind == "vote" ? `<p>${esc(T.for)}: ${n("f")} · ${esc(T.against)}: ${n("a")}</p>` : V.stop.co == null || V.stop.unknown ? "" : ps([{ c: T.coalition, s: T.support, o: T.outside }[mine[0].r]])}${list(V.stop.src)}`, 1);
}
function unitSheet(u) {
  V.focus = u; paint(); wake(); const n = people.filter((m) => unitOf(m) == u).length, P = D.party[u];
  open(`<h2>${esc(unitName(u))}</h2><p>${esc(fill(T.votes, n))}. ${esc(T.move)}</p><div class="mv">${[["against", T.against], ["abstain", T.out], ["for", V.test == "budget" ? T.for : T.dissolve]].map(([v, l]) => press1(`data-mv="${v}" data-u="${u}"`, V.side[u] == v, esc(l))).join("")}</div>${u == "rebels" ? ps([T.firstDay]) + D.rebels.map((i) => `<p>${esc(D.members[i].n)} · ${esc(D.party[people.find((m) => m.m == i)?.p]?.n ?? "")}</p>`).join("") : ps([P.note]) + list(P.src)}`, 1);
}
on($("why"), "click", whySheet);
on($("ask"), "click", () => {
  const g = (i) => { const s = D.stops.find((x) => x.id == i); return s ? line(`data-go="${i}"`, s.t, s.when) : ""; }, votes = D.stops.filter((s) => s.kind == "vote" && !s.old), done = D.stops.find((s) => s.id == "f-raam");
  open(`<h2>${esc(T.pick)}</h2>${note(T.pickNote)}${h3(T.askMaybe)}${turns()}${done ? line('data-returns="1"', T.askReturn, "") : ""}${h3(T.askSaid)}${D.issues.map((I) => line(`data-issue="${I.id}"`, I.ask, "")).join("")}${h3(T.askVotes)}${votes.map((s) => g(s.id)).join("")}${h3(T.askTotals)}${D.stops.filter((s) => s.kind == "total").map((s) => g(s.id)).join("")}${h3(T.askPast)}${["v2021", "g2012", "g1993", "g2014", "b2026"].map(g).join("")}`);
});
/* Full screen, for a room: a clicker's page keys and the arrows move through time from anywhere. Not on phones, where a room is not watching. */
if (!guest && document.fullscreenEnabled && matchMedia("(min-width: 760px)").matches) {
  $("full").hidden = false; on($("full"), "click", () => void root.requestFullscreen().catch(() => { $("full").hidden = true; }));
  on(document, "fullscreenchange", () => { if (!document.fullscreenElement) requestAnimationFrame(() => root.scrollIntoView({ block: "start", behavior: "instant" })); });
  on(document, "keydown", (e) => { if (document.fullscreenElement != root || isOpen() || e.defaultPrevented) return; const d = { PageDown: 1, PageUp: -1, ArrowRight: dir, ArrowLeft: -dir }[e.key]; if (d) { e.preventDefault(); visit(D.stops.indexOf(V.stop) + d); } });
}
on($("about"), "click", () => open(`<h2>${esc(T.about)}</h2>${D.about.map(([h, p]) => h3(h) + ps([p])).join("")}${note(now.when)}`));
const indexOf = (id) => D.stops.findIndex((s) => s.id == id);
on($("body"), "click", (e) => {
  const d = e.target.closest("button")?.dataset; if (!d) return;
  if (d.go) { shut(); visit(indexOf(d.go)); } else if (d.issue) { shut(); setStop(now); V.issue = D.issues.find((i) => i.id == d.issue); jump(nowI); }
  else if (d.returns) { shut(); const i = indexOf("f-raam"); setStop(D.stops[i]); V.side = { ...D.returns }; V.branch = -1; jump(i); }
  else if (d.mv) { move(d.u, d.mv); shut(); } else if (d.party) focusParty(d.party);
});
on($("switch"), "click", (e) => { const d = e.target.closest("button")?.dataset; if (!d || seg) return; if (d.sg) V.signed = d.sg == "1"; else choose(V.stop, +d.fk); buzz(6); go(); });
on($("chips"), "click", (e) => { const b = e.target.closest("button"); if (b) focusParty(b.dataset.p); });

/* ---------- time: one position, held by the finger ---------- */
const rail = $("rail"), STEP = D.step, FORK = '<svg viewBox="0 0 34 34" aria-hidden="true"><path d="M17 33V21M17 21C17 13 7 14 7 5M17 21C17 13 27 14 27 5M3 9l4-5 4 5M23 9l4-5 4 5"/></svg>';
const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t)), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), tallies = (s) => (s.counts || (s.seats && s.kind == "vote" ? [s.seats.filter((x) => x[3] == "f").length, s.seats.filter((x) => x[3] == "a").length] : null));
root.style.setProperty("--st", STEP + "px"); rail.innerHTML = D.stops.map((s, i) => {
  const h = (n) => Math.round(n / 120 * 36) + "px", c = tallies(s), bar = c ? `<u class="v n" style="height:${h(c[1])}"></u><u class="v" style="height:${h(c[0])}"></u>` : s.co ? `<u style="height:${h(s.co)}"></u>` : s.kind == "what" ? FORK : s.kind == "road" ? "<em>?</em>" : '<u style="height:3px"></u>';
  return `<button type="button" tabindex="-1" class="st${i > nowI ? " ah" : ""}${i == nowI + 1 ? " f0" : ""}" data-i="${i}" aria-label="${esc(`${s.when}: ${s.t}`)}"><i>${bar}</i>${esc(s.lab)}</button>`;
}).join("");
let pos = nowI, vel = 0, goal = null, om = 8, held = false, seg = null, rOff = 0, stale = false, marked = null, seen = {};
function mark(i) { if (marked == i) return; const a = rail.children[marked], b = rail.children[i]; a?.removeAttribute("aria-current"); if (a) a.tabIndex = -1; b.setAttribute("aria-current", "true"); b.tabIndex = 0; marked = i; }
function setStop(s) { V.stop = s; V.issue = null; V.signed = false; V.focus = null; V.branch = 0; if (s.kind == "what") choose(s, s.start); }
/** Where everyone would stand at another stop, without going there. */
function scene(i) { const k = { ...V }, mk = marks, md = mode; setStop(D.stops[i]); const L = build(), r = { L, marks, mode }; Object.assign(V, k); marks = mk; mode = md; return r; }
const custom = () => V.issue || (V.stop.kind == "what" && V.branch != V.stop.start);
function take(sc, i) { setStop(D.stops[i]); roles = sc.L; marks = sc.marks; mode = sc.mode; setEra(); box.classList.remove("issue"); for (const a of A) dress(a); stale = true; mark(i); }
/** Between two stops every person has a place in each. Their walk is as far along as the finger is. */
function setSeg(i) {
  let cur = D.stops.indexOf(V.stop);
  if (cur != i && cur != i + 1) { const n = cur < i ? i : i + 1, sc = scene(n); cast(sc.L, (a) => a.role); for (const a of A) a.role = a.next; take(sc, n); cur = n; }
  const here = { L: roles, marks, mode }, low = cur == i, sc = scene(low ? i + 1 : i); cast(sc.L, (a) => a.role);
  for (const a of A) { a.wait = 0; a.lo = low ? a.role : a.next; a.hi = low ? a.next : a.role; } seg = { i, lo: low ? here : sc, hi: low ? sc : here };
}
function cross(w) {
  const was = custom(), up = w > seg.i; for (const a of A) a.role = up ? a.hi : a.lo; take(up ? seg.hi : seg.lo, w);
  if (was) { const end = up ? "lo" : "hi", sc = scene(up ? seg.i : seg.i + 1); cast(sc.L, (a) => a.role); for (const a of A) a[end] = a.next; seg[end] = sc; }
  if (Math.abs(vel) < 7) buzz(4);
}
/** Advance the slide by one frame. Returns true while anything is still sliding. */
function slide(dt) {
  if (goal != null && !held) { const d = pos - goal, e = Math.exp(-om * dt), c = vel + om * d; pos = goal + (d + c * dt) * e; vel = (vel - om * c * dt) * e; if (Math.abs(pos - goal) < .003 && Math.abs(vel) < .05) { pos = goal; vel = 0; goal = null; } }
  if (rOff) { rOff *= Math.exp(-dt * 8); if (Math.abs(rOff) < .004) rOff = 0; }
  rail.style.transform = `translate3d(${-(pos + rOff) * STEP * dir}px,0,0)`;
  const p = clamp(pos, 0, N - 1), i = Math.min(N - 2, Math.floor(p)), f = p - i;
  if (held || goal != null) { if (!(seg && seg.i == i) && f > 0 && f < 1) setSeg(i); if (seg && seg.i == i) { const w = f < .5 ? i : i + 1; if (D.stops[w] != V.stop) cross(w); } }
  else if (seg) { const w = Math.round(p); if (D.stops[w] != V.stop && (w == seg.i || w == seg.i + 1)) cross(w); seg = null; stale = true; }
  if (stale && Math.abs(vel) < 6) { stale = false; paint(); }
  const off = p - Math.round(p), o = still ? 1 : stale ? 0 : clamp(1.15 - Math.abs(off) * 3, 0, 1), x = still || !off ? "" : `translate3d(${-off * 70 * dir}px,0,0)`;
  if (o != seen.o || x != seen.x) { seen = { o, x }; for (const id of ["title", "sub"]) { $(id).style.opacity = o; $(id).style.transform = x; } for (const id of ["marks", "mid", "switch", "why"]) $(id).style.opacity = o; $("switch").style.pointerEvents = o < .9 ? "none" : ""; }
  if (stale) $("when").textContent = V.stop.when;
  return held || goal != null || rOff != 0 || seg != null;
}
/** Go straight there: people take one walk, however far away the date is. */
function jump(i) { rOff = still ? 0 : pos + rOff - i; pos = i; opening = false; go(); }
function visit(i) { if (!D.stops[i]) return; $("hint").hidden = true; if (Math.abs(i - pos) <= 1.5 && !V.issue && !still) { opening = false; goal = i; om = 6.5; wake(); } else { setStop(D.stops[i]); jump(i); } }
let swallow = false;
/** Make a surface slide time. `per` is how many pixels make one stop. */
function slider(el, per, ok = () => true, begin = () => {}) {
  let g = null;
  const start = (e) => { Object.assign(g, { on: true, x: e.clientX, p: pos, log: [[e.timeStamp, e.clientX]] }); goal = null; vel = 0; held = true; opening = false; for (const a of A) a.wait = 0; $("hint").hidden = true; $("words").classList.remove("in"); begin(); try { el.setPointerCapture(e.pointerId); } catch {} wake(); };
  on(el, "pointerdown", (e) => { if (e.button || g || !ok()) return; swallow = false; g = { id: e.pointerId, x: e.clientX, y: e.clientY, from: Math.round(pos) }; if (goal != null) start(e); });
  on(el, "pointermove", (e) => {
    if (!g || e.pointerId != g.id) return; const dx = (e.clientX - g.x) * dir, dy = e.clientY - g.y;
    if (!g.on) { if (!ok() || (Math.abs(dy) > 12 && Math.abs(dy) > Math.abs(dx))) { g = null; return; } if (Math.abs(dx) >= 6) start(e); return; }
    const q = g.p - dx / per(); pos = q < 0 ? q * .3 : q > N - 1 ? N - 1 + (q - N + 1) * .3 : q; g.log.push([e.timeStamp, e.clientX]); while (g.log.length > 2 && e.timeStamp - g.log[0][0] > 90) g.log.shift();
    const a = g.log[0], dt = e.timeStamp - a[0]; vel = dt > 0 ? -(e.clientX - a[1]) * dir / per() / dt * 1000 : 0; wake();
  });
  const end = (e) => {
    if (!g || e.pointerId != g.id) return; const k = g; g = null; if (!k.on) return; held = false; swallow = true; setTimeout(() => { swallow = false; }, 60);
    const v = e.timeStamp - k.log.at(-1)[0] > 70 || e.type == "pointercancel" ? 0 : vel; let t = Math.round(pos + v * .2); if (Math.abs(v) > 1 && t == k.from && Math.sign(v) == Math.sign(pos - k.from)) t += Math.sign(v);
    goal = clamp(t, 0, N - 1); vel = v; om = clamp(Math.abs(v) / Math.max(.1, Math.abs(goal - pos)), 7, 14); wake();
  };
  on(el, "pointerup", end); on(el, "pointercancel", end);
}
const wide = () => Math.min(230, W * .52);
slider($("track"), () => STEP); slider($("words"), wide); slider(cv, wide, () => !(press && (press.hold || (press.unit && press.mouse))), () => { press = null; hot = null; tip(); });
on(box, "click", (e) => { if (swallow) { swallow = false; e.stopPropagation(); e.preventDefault(); } }, { capture: true });
// Only a sideways wheel moves time; up and down stay with the page.
let wheelT = 0; for (const el of [$("track"), cv]) on(el, "wheel", (e) => { if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault(); $("hint").hidden = true; opening = false; goal = null; held = true; vel = 0; pos = clamp(pos + e.deltaX * dir * (e.deltaMode ? 30 : 1) / STEP / 2.2, 0, N - 1); clearTimeout(wheelT); wheelT = setTimeout(() => { held = false; goal = Math.round(pos); om = 9; wake(); }, 110); wake(); }, { passive: false });
on(rail, "click", (e) => { const b = e.target.closest(".st"); if (b) visit(+b.dataset.i); });
on($("eras"), "click", (e) => { const k = e.target.dataset.e; if (k) visit(k == "past" ? lastPast : k == "now" ? nowI : nowI + 1); });

/* ---------- the address: always the moment on screen, so the link to it can be sent ---------- */
const base = home == "/" ? "" : home, SEATS = base + "/seats/";
function address() {
  const s = V.stop, slug = momentSlug(V); if (!slug) return home;
  const mix = s.kind == "what" && !V.issue && V.branch < 0 ? mixQuery(s.forks[s.start].side, V.side) : ""; return SEATS + slug + (mix ? "?votes=" + mix : "");
}
let syncT = 0;
/** Written once time has settled, and past the router's own copy of replaceState: a swipe is not a new page to load or to count. */
function sync() {
  clearTimeout(syncT); if (!started || guest) return;
  syncT = setTimeout(() => { const to = address(), here = location.pathname; if (gone || (here != home && !here.startsWith(SEATS)) || (to == here && !location.search.includes("votes=")) || to == here + location.search) return; History.prototype.replaceState.call(history, history.state, "", to); }, 300);
}
function arrive() {
  const q = new URLSearchParams(location.search), m = guest ? findMoment(D, guest.start) : location.pathname.startsWith(SEATS) ? findMoment(D, location.pathname.slice(SEATS.length)) : root.dataset.opens && !q.has("moment") && !q.has("hall") ? findMoment(D, root.dataset.opens) : null, old = m || guest ? null : D.stops[indexOf(q.get("moment") ?? q.get("hall"))];
  if (old) setStop(old); if (!m) return !!old;
  setStop(m.stop); V.issue = m.issue; V.signed = m.signed; if (m.stop.kind == "what") { choose(m.stop, m.branch); const mix = readMix(m.stop.forks[m.stop.start].side, q.get("votes")); if (mix) { V.side = mix; V.branch = -1; } } return true;
}
let sentT = 0;
on($("send"), "click", async () => {
  const url = (guest?.site ?? location.origin) + address(), title = $("title").textContent, say = $("send").lastElementChild;
  try {
    if (navigator.share && matchMedia("(pointer: coarse)").matches) { await navigator.share({ title, text: title, url }); countShare("link"); return; }
    await navigator.clipboard.writeText(url); countShare("link"); say.textContent = T.sent; clearTimeout(sentT); sentT = setTimeout(() => { say.textContent = T.send; }, 2500);
  } catch (e) { if (e?.name != "AbortError") open(`<h2>${esc(title)}</h2><p><a href="${esc(url)}" ${guest ? 'target="_blank" rel="noopener" data-out' : ""}>${esc(url)}</a></p>`, 1); }
});
// The site's name leads home, and home is today: without this the address would change and the seats would not.
on(document, "click", (e) => { const a = e.target.closest?.("a[href]"); if (a && !guest && !e.metaKey && !e.ctrlKey && a.origin == location.origin && a.pathname == home && !a.hash && V.stop != now) { setStop(now); jump(nowI); } });

// WordPress lets a widget open pages of its own site only, so there a source opens this moment on the site, where the source is a tap away.
const secret = guest && /secret=([A-Za-z0-9]+)/.exec(location.hash)?.[1];
if (secret) on(root, "click", (e) => { const a = e.target.closest?.("a[target=_blank]"); if (!a || a.dataset.out != null) return; e.preventDefault(); parent.postMessage({ message: "link", value: guest.site + address(), secret }, "*"); });

/* ---------- start ---------- */
let started = false; const timers = [];
const ro = new ResizeObserver(() => {
  const r = $("stage").getBoundingClientRect(); if (!r.width || (r.width == W && r.height == H)) return; W = r.width; H = r.height; dpr = Math.min(3, devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; sprites.clear();
  if (started) { const h = $("hint").hidden; go(); $("hint").hidden = h; return; }
  started = true; const sent = arrive();
  for (const a of A) { a.x = W / 2; a.y = H + 40; a.al = 0; } go(true); if (sent) for (const a of A) a.wait = 0;
  timers.push(setTimeout(() => $("hint").classList.add("on"), still ? 300 : 5000), setTimeout(() => $("hint").classList.remove("on"), 14000));
});
ro.observe($("stage"));
const relight = () => { if (!started) return; const h = $("hint").hidden; setEra(); for (const a of A) if (a.role) dress(a); $("hint").hidden = h; wake(); };
on(night, "change", relight); const theme = new MutationObserver(relight); theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
document.fonts?.ready.then(wake); root.dataset.ready = "true"; root.hall = { V, A, jump(i) { setStop(D.stops[i]); jump(i); }, issue(id, signed) { setStop(now); V.issue = D.issues.find((i) => i.id == id); V.signed = !!signed; go(); }, at: () => pos, stops: D.stops, issues: D.issues };
return () => { gone = true; ac.abort(); ro.disconnect(); theme.disconnect(); timers.forEach(clearTimeout); [wheelT, syncT, sentT].forEach(clearTimeout); delete root.hall; };
}
