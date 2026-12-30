import { describe, expect, it } from "vitest";
import results from "@/data/results.json";
import families from "@/data/voters-2026.json";
import { CAMPS, CAMP_LETTERS, campLead, campRow, campVotes, type Camp } from "./camps";
import { governmentInOffice, type Role } from "./government-in-office";
import { finalResult } from "./final-result";
import { historicalElections } from "./votemap-data";

const e22 = historicalElections[4];
const idOf = results.letters as Record<string, string>;
describe("the sides of the government", () => {
  it("places each 2026 list with most of the members it elected", () => {
    const camp: Record<Role, Camp | null> = { coalition: "coalition", support: "raam", abstained: "jl", opposition: "opposition" };
    for (const c of CAMPS) for (const letters of CAMP_LETTERS["2026-10-27"][c]) {
      const id = idOf[letters], seats: Partial<Record<Camp, number>> = {};
      for (const f of governmentInOffice.factions.filter((x) => x.partyId === id)) seats[camp[f.role]!] = (seats[camp[f.role]!] ?? 0) + f.seats;
      expect(Object.entries(seats).sort((a, b) => b[1] - a[1])[0][0], id).toBe(c);
    }
    const seated = finalResult.lists.filter((l) => l.seats > 0).map((l) => l.id).sort();
    expect(CAMPS.flatMap((c) => CAMP_LETTERS["2026-10-27"][c].map((l) => idOf[l])).sort()).toEqual(seated);
  });
  it("places each 2022 list with its successor", () => {
    const now = (id: string) => CAMPS.find((c) => CAMP_LETTERS["2026-10-27"][c].some((l) => idOf[l] === id));
    for (const f of families.families.filter((x) => x.id !== "arab")) for (const l of f.letters2022)
      expect(CAMP_LETTERS["2022-11-01"][now(f.ids2026[0])!], f.id).toContain(l);
    expect(CAMPS.flatMap((c) => CAMP_LETTERS["2022-11-01"][c]).sort()).toEqual(families.families.flatMap((f) => f.letters2022).sort());
  });
  it("adds up to the valid votes in every town and nationally, and names no leader without votes or in a tie", () => {
    for (const row of e22.rows) {
      const v = campRow(e22, row);
      if (!row[3]) expect(v).toBeNull();
      else expect(v!.coalition + v!.raam + v!.jl + v!.opposition + v!.none).toBe(row[3]);
    }
    const nat = campVotes(e22, e22.lists.map((l) => l.votes), e22.national.valid)!;
    expect(nat.none).toBe(e22.national.other + e22.lists.find((l) => l.name === "Jewish Home")!.votes);
    expect(campLead(null)).toBeNull();
    expect(campLead({ coalition: 5, raam: 0, jl: 0, opposition: 5, none: 0, valid: 10 })).toBeNull();
    expect(campLead({ coalition: 6, raam: 0, jl: 0, opposition: 4, none: 0, valid: 10 })).toEqual({ camp: "coalition", share: 0.6, step: 1 });
    expect(campVotes(historicalElections[0], [], 10)).toBeNull();
  });
});
