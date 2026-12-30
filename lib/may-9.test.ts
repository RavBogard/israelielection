import { describe, expect, it } from "vitest";
import { budgetCount, budgetStands, cleanRun, costsOf, endingOf, game, lawCount, resultText, sinkers, STEPS, UNITS } from "./may-9";

/** Every run a reader can finish. */
function runs(run = ""): string[] {
  return endingOf(run) ? [run] : STEPS[run.length].options.flatMap((o) => runs(run + o.id));
}
const all = runs();
const score = (run: string) => { const c = endingOf(run)!.count; return `${c.for}-${c.against}`; };

describe("Get to May 9", () => {
  it("seats the whole Knesset and starts from December's votes, with Nir Barkat counted", () => {
    expect(UNITS.reduce((n, u) => n + u.seats, 0)).toBe(120);
    expect(budgetCount("")).toMatchObject({ for: 58, against: 51, abstain: 11 });
  });
  it("counts the runs a reader will compare", () => {
    // Pinned on the factions of December 30, 2026. If a faction changes, check that the game still works before changing these.
    expect(["baaa", "aaaa", "baba", "babc", "bbbc", "bacc", "caaa", "caab", "caac", "caad", "abab", "aaad", "babd"].map((r) => `${r} ${score(r)}`)).toEqual([
      "baaa 58-51", "aaaa 58-51", "baba 54-55", "babc 56-53", "bbbc 56-53", "bacc 55-54", "caaa 50-51", "caab 52-49", "caac 52-49", "caad 55-57", "abab 53-56", "aaad 63-57", "babd 59-61"]);
    expect(lawCount("baa")).toMatchObject({ for: 66, against: 43 });
    expect(lawCount("bab")).toMatchObject({ for: 56, against: 53 });
    expect(endingOf("cab")).toMatchObject({ won: false, by: "law", count: { for: 48, against: 53 } });
  });
  it("can be won and lost from every first decision, and every option can matter", () => {
    for (const o of STEPS[0].options) {
      const mine = all.filter((r) => r[0] === o.id);
      expect(mine.some((r) => endingOf(r)!.won), o.label).toBe(true);
      expect(mine.some((r) => !endingOf(r)!.won), o.label).toBe(true);
    }
    STEPS.forEach((step, i) => step.options.forEach((o) => expect(all.some((r) => r[i] === o.id && endingOf(r)!.won), o.label).toBe(true)));
  });
  it("explains every vote, result and cost with words and known sources", () => {
    for (const run of all) {
      for (let i = 1; i <= run.length; i++) expect(resultText(run.slice(0, i)), run).not.toBe("");
      for (const s of Object.values(budgetStands(run))) for (const id of game.why[s.why].sources) expect(game.sources[id]).toBeTruthy();
      for (const c of costsOf(run)) expect(game.costs[c]).toBeTruthy();
    }
    for (const s of STEPS) for (const id of s.sources) expect(game.sources[id]).toBeTruthy();
  });
  it("names who could have sunk a win", () => {
    expect(sinkers("baaa").map((u) => u.id)).toEqual(expect.arrayContaining(["raam", "utj", "jl"]));
    expect(sinkers("baba")).toEqual([]);
  });
  it("reads a run from a link and drops what does not belong", () => {
    expect(cleanRun("baaa")).toBe("baaa");
    expect(cleanRun("bazz")).toBe("ba");
    expect(cleanRun("caba")).toBe("cab");
    expect(cleanRun("baaaXYZ")).toBe("baaa");
    expect(cleanRun(undefined)).toBe("");
  });
});
