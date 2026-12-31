/** The horseshoe of the chamber in a W by H box: seat 0 at the foot of one leg, the 61st just past the top. */
export function horseshoe(W: number, H: number) {
  const pad = 20, R = Math.min(W / 2 - pad, H - pad - 10), leg = Math.max(0, Math.min(H - R - pad - 14, R * 1.05)), cx = W / 2, cy = pad + R, rows = 5, radii = Array.from({ length: rows }, (_, i) => R * (0.47 + (0.53 * i) / (rows - 1))), len = radii.map((q) => Math.PI * q + 2 * leg), sum = len.reduce((a, b) => a + b);
  const n = len.map((l) => 2 * Math.round((60 * l) / sum)); n[rows - 1] += 120 - n.reduce((a, b) => a + b);
  const size = Math.min((R * 0.53) / (rows - 1), sum / 120) * 1.02, out: { x: number; y: number; t: number; q: number }[] = [];
  radii.forEach((q, i) => { for (let j = 0; j < n[i]; j++) { const t = (j + 0.5) / n[i], d = t * len[i], a = (d - leg) / q; out.push(d < leg ? { x: cx + q, y: cy + leg - d, t, q } : d > leg + Math.PI * q ? { x: cx - q, y: cy + d - leg - Math.PI * q, t, q } : { x: cx + q * Math.cos(a), y: cy - q * Math.sin(a), t, q }); } });
  return { places: out.sort((a, b) => a.t - b.t || a.q - b.q), size, inner: cy - radii[0], cy, r: radii[0] };
}
