/** Where 120 people stand when each takes a side: against on the left, for on the right, everyone else in a strip above. Pure, so the server and the browser place them alike. */
export type Side = "for" | "against" | "out";
export type Place = [side: Side, x: number, y: number, size: number, ring: 0 | 1];
export const BOX = { w: 360, h: 316, numbers: 118 };
const round = (x: number) => Math.round(x * 10) / 10;

export const tally = (sides: Side[]): Record<Side, number> => sides.reduce((n, s) => ({ ...n, [s]: n[s] + 1 }), { for: 0, against: 0, out: 0 });
export function placeSeats(seats: { side: Side; ring?: boolean }[]): Place[] {
  const count = tally(seats.map((s) => s.side)), n = { for: 0, against: 0, out: 0 }, most = Math.max(count.for, count.against);
  const [PER, CELL] = most > 81 ? [11, 15.6] : most > 64 ? [9, 19.2] : [8, 21.5], OUT = count.out > 96 ? { per: 28, cell: 12.6 } : { per: 24, cell: 14.6 };
  return seats.map(({ side, ring }): Place => {
    const i = n[side]++;
    if (side === "out") { const row = Math.floor(i / OUT.per), wide = Math.min(OUT.per, count.out - row * OUT.per); return ["out", round(BOX.w / 2 + ((i % OUT.per) - (wide - 1) / 2) * OUT.cell), round(30 + row * OUT.cell), OUT.cell, ring ? 1 : 0]; }
    return [side, round(BOX.w / 2 + (side === "for" ? 1 : -1) * (7 + CELL * ((i % PER) + 0.5))), round(BOX.numbers + 14 + CELL * (Math.floor(i / PER) + 0.5)), CELL, ring ? 1 : 0];
  });
}
