import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseGeography } from "./election-lifecycle/geography";
import { parseExpc } from "./results";
import { blocChange, certified, families, nearMisses, rollParts, townGroups, turnoutRows, voters } from "./voters";

const c = certified;
const total = (y: 2022 | 2026) => rollParts(y).parts.reduce((n, p) => n + p.n, 0);

describe("how Israel voted", () => {
  it("accounts for every eligible voter in both elections", () => {
    expect(c.voted).toBe(5_717_397);
    expect(total(2026)).toBe(c.eligible);
    expect(total(2022)).toBe(6_788_804);
    for (const y of [2022, 2026] as const) for (const p of rollParts(y).parts) expect(p.n).toBeGreaterThan(0);
    expect(rollParts(2026).parts.find((p) => p.id === "below")!.n).toBe(306_478);
  });
  it("supports the sentences the page states in words", () => {
    const f = Object.fromEntries(families.map((x) => [x.id, x]));
    expect(f.likud.change).toBeGreaterThan(0);
    expect(f.shas.change / f.shas.then).toBeLessThan(-0.23);
    expect(f.shas.change / f.shas.then).toBeGreaterThan(-0.25);
    expect([blocChange("net"), blocChange("arab")]).toEqual([92_134, 327_076]);
    for (const m of nearMisses) expect(m.votes).toBeLessThan(m.line);
    expect(turnoutRows[0].then).toBeCloseTo(63.81, 1);
    for (const d of voters.districts) expect(Math.abs(d.net + d.opp + d.arab - 100)).toBeLessThan(0.5);
  });
  it("shows town groups only from a file whose totals are the certified ones", () => {
    // The 2022 file stands in for a complete one: its own totals play the certified part.
    const csv = readFileSync("lib/fixtures/cec-2022-expc.csv", "utf8");
    const geo = parseGeography(csv, "2026-11-08T00:00:00Z", null), count = parseExpc(csv);
    expect(townGroups(geo).state).toBe("unavailable");
    const r = townGroups(geo, count);
    if (r.state !== "ready") throw new Error("expected town groups");
    expect(r.groups).toHaveLength(8);
    for (const g of r.groups) {
      expect(g.turnout[1]).toBeCloseTo(g.turnout[0], 6);
      for (const b of g.blocs) expect(b.net + b.opp + b.arab).toBeLessThanOrEqual(1);
    }
    expect(townGroups({ ...geo, rows: geo.rows.filter((x) => x.code !== 6100) }, count).state).toBe("unavailable");
  });
});
