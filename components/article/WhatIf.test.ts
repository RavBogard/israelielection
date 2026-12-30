import { describe, expect, it } from "vitest";
import { finalResult } from "@/lib/final-result";
import { allocate } from "@/lib/results";
import { resultsConfig } from "@/lib/results-live";
import { signedPairs, whatIfLists } from "./WhatIf";

const seats = (threshold: number) => allocate(Object.fromEntries(whatIfLists.map((l) => [l.id, l.votes])), finalResult.valid, threshold, signedPairs).seats;

describe("the recount tool on the seats guide", () => {
  it("gives the certified seats under the real rules", () => {
    const real = seats(resultsConfig.threshold);
    for (const l of whatIfLists) expect(real[l.id] ?? 0, l.id).toBe(l.seats);
  });
  it("always fills 120 seats, and lets the Reservists in at 2.5%", () => {
    for (let t = 1; t <= 6; t += 0.25) expect(Object.values(seats(t / 100)).reduce((a, b) => a + b, 0), String(t)).toBe(120);
    expect(seats(0.025).res).toBeGreaterThan(0);
  });
});
