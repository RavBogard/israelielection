import { describe, expect, it } from "vitest";
import { certifiedLocalities } from "./certified-localities";
import type { FinalResult } from "./final-result";

const raw = "סמל ישוב,בזב,מצביעים,פסולים,כשרים,מחל,דרך,עם,ני\n5000,400,300,10,290,100,150,40,0\n6100,300,200,0,200,150,30,19,1\n9999,0,110,10,100,60,38,2,0";
const record = { raw, current: { capturedAt: "2026-11-08T00:06:17Z", sourceUpdatedAt: null } } as unknown as Parameters<typeof certifiedLocalities>[0];
const final = { election: "2026-10-27", valid: 590, invalid: 20, eligible: 700, lists: [{ id: "likud", votes: 310, seats: 60 }, { id: "yashar", votes: 218, seats: 50 }, { id: "raam", votes: 61, seats: 10 }] } as FinalResult;
describe("the certified 2026 vote by locality", () => {
  it("keeps every vote: named lists, the rest, and envelopes apart from towns", () => {
    const e = certifiedLocalities(record, final)!;
    expect(e.lists.map((l) => [l.name, l.votes, l.seats])).toEqual([["Likud", 310, 60], ["Yashar!", 218, 50], ["Ra'am (United Arab List)", 61, 10]]);
    expect(e.rows).toEqual([[5000, 400, 300, 290, 100, 150, 40], [6100, 300, 200, 200, 150, 30, 19]]);
    expect(e.envelopes).toEqual({ valid: 100, votes: [60, 38, 2], other: 0 });
    expect(e.national).toEqual({ eligible: 700, voted: 610, valid: 590, other: 1 });
  });
  it("offers nothing when the file differs from the certified result, or there is no file", () => {
    expect(certifiedLocalities(record, { ...final, valid: 591 })).toBeNull();
    expect(certifiedLocalities(record, { ...final, invalid: 19 })).toBeNull();
    expect(certifiedLocalities(record, { ...final, lists: [{ id: "likud", votes: 311, seats: 60 }] })).toBeNull();
    expect(certifiedLocalities(null, final)).toBeNull();
    expect(certifiedLocalities({ ...record!, raw: "broken" }, final)).toBeNull();
  });
});
