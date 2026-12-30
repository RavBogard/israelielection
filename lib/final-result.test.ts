import { describe, expect, it } from "vitest";
import { finalResult as r, isFinal, otherVotes, votersOf, votesWithoutSeats } from "./final-result";
import { results, type Count } from "./results";
import { resultsConfig } from "./results-live";

describe("the final result", () => {
  it("adds up: 120 seats, and never more votes than were cast", () => {
    expect(r.lists.reduce((n, l) => n + l.seats, 0)).toBe(120);
    expect(otherVotes()).toBeGreaterThan(0);
    expect(votersOf()).toBe(5_717_397);
    expect(votesWithoutSeats()).toBe(306_478);
  });
  it("gives the certified seats when the site's own allocation runs on the votes", () => {
    const letters = Object.fromEntries(Object.entries(resultsConfig.letters).map(([l, id]) => [id, l]));
    const count: Count = { eligible: r.eligible, voted: votersOf(), invalid: r.invalid, valid: r.valid, localities: 0, votes: Object.fromEntries(r.lists.map((l) => [letters[l.id], l.votes])) };
    const seats = Object.fromEntries(results(count, resultsConfig).lists.map((l) => [l.partyId, l.seats]));
    for (const l of r.lists) expect([l.id, seats[l.id]]).toEqual([l.id, l.seats]);
  });
  it("is final from the day the committee approved it", () => {
    expect(isFinal("2026-11-03")).toBe(false);
    expect(isFinal("2026-11-04")).toBe(true);
  });
});
