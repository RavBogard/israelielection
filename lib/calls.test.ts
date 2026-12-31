import { describe, expect, it } from "vitest";
import { passes, readGuess, writeGuess } from "./call-code";
import { calls, callView } from "./calls";
import { votes } from "./knesset";
import { tally, type Side } from "./seat-sides";

const open = "2026-12-31";
describe("votes to call", () => {
  it("cover all 120 seats, by parties a link can carry", () => {
    for (const { id, units } of calls) {
      const v = callView(id, open)!;
      expect(v.seats).toHaveLength(120); expect(v.closed).toBe(false); expect(v.result).toBeNull();
      expect(new Set(v.parties.map((p) => p.id))).toEqual(new Set(units)); expect(Object.keys(v.start).sort()).toEqual([...units].sort());
      expect(v.sources.length).toBeGreaterThan(0);
    }
  });
  it("keep the order sent links are written in", () => { for (const c of calls) expect(c.units.join(" ")).toBe("yashar dem yb utj yesh-atid raam jl bennett likud otzma rz shas zehut rebels"); });
  it("stop taking calls after the last day", () => { expect(callView("draft-law", "2027-03-10")!.closed).toBe(false); expect(callView("draft-law", "2027-03-11")!.closed).toBe(true); });
  it("say nothing of likelihood", () => { expect(JSON.stringify(calls)).not.toMatch(/likely|odds|chance|predict|percent|%/i); });
  it("show a held vote seat by seat, as the record has it", () => {
    const c = calls[0], v = votes.find((x) => x.id === 46968)!; c.vote = v.id;
    const n = tally(callView(c.id, open)!.result!.sides); c.vote = null;
    expect([n.for, n.against]).toEqual([v.for.length, v.against.length]);
  });
});
describe("a sent call", () => {
  const units = ["a", "b", "c"], g: Record<string, Side> = { a: "for", b: "against", c: "out" };
  it("comes back as it went", () => { expect(readGuess(units, writeGuess(units, g))).toEqual(g); expect(readGuess(units, writeGuess(units, "none"))).toBe("none"); });
  it("is ignored when it is not one", () => { for (const x of [null, "", "kk", "kkkk", "kkx", "KKK"]) expect(readGuess(units, x)).toBeNull(); });
  it("passes on more for than against", () => { expect(passes({ for: 60, against: 59, out: 1 })).toBe(true); expect(passes({ for: 60, against: 60, out: 0 })).toBe(false); });
});
