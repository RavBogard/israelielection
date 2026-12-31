import { describe, expect, it } from "vitest";
import { calls } from "./calls";
import { hallData } from "./hall/build";
import { ownPairs, ownWordsForCall, ownWordsOn, type OwnPair } from "./own-words";

const D = hallData("en", "2026-12-31"), places = [...D.stops.map((s) => s.id), ...D.issues.map((i) => i.id)];
const said = (who: string) => ({ quote: "Words", who, role: "a role", source: { name: "A paper", date: "2026-12-20", url: "https://example.com/" } });
const yes: OwnPair[] = [{ id: "sample", on: ["f-law"], call: "draft-law", approved: "2026-12-31", ask: "Should it?", for: said("One"), against: said("Two") }];
describe("each side in its own words", () => {
  it("gives every question one short, sourced quotation a side", () => {
    for (const p of ownPairs) for (const s of [p.for, p.against]) {
      expect(s.quote.length, s.quote).toBeLessThanOrEqual(125); expect(s.source.url).toMatch(/^https:\/\//); expect(s.source.date).toMatch(/^\d{4}-\d\d-\d\d$/); expect(s.who && s.role).toBeTruthy();
    }
  });
  it("points at places that exist, one pair to a place", () => {
    const on = ownPairs.flatMap((p) => p.on);
    for (const id of on) expect(places).toContain(id);
    expect(new Set(on).size).toBe(on.length);
    for (const p of ownPairs) if (p.call) expect(calls.map((c) => c.id)).toContain(p.call);
  });
  it("shows nothing a person has not approved, and nothing outside English", () => {
    const p = yes[0], held = [{ ...p, approved: null }];
    expect(ownWordsOn(p.on[0], "en", held)).toBeNull(); expect(ownWordsOn(p.on[0], "en", yes)!.voices.map((v) => v.side)).toEqual(["For", "Against"]);
    expect(ownWordsOn(p.on[0], "he", yes)).toBeNull(); expect(ownWordsForCall("draft-law", yes)!.voices[0].who).toBe(p.for.who);
  });
});
