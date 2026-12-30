import { expect, it } from "vitest";
import data from "@/data/partner-voters.json";
import { agreements } from "./coalition-agreements";
import { COMMUNITY_TOWNS } from "./communities-2026";
import { governmentInOffice } from "./government-in-office";
import { partners } from "./partner-voters";
import { TOWN_GROUP_TITLES } from "./town-group-titles";

it("covers every partner and Ra'am, with a source behind each position and a clause behind each gain", () => {
  const wanted = new Set(governmentInOffice.factions.filter((f) => f.role === "coalition" || f.role === "support").map((f) => f.partyId));
  expect(new Set(partners.map((p) => p.id))).toEqual(wanted);
  for (const p of partners) for (const t of p.topics) {
    if (t.asked) expect(t.source?.url, `${p.id} ${t.id}`).toMatch(/^https:/);
    if (t.got) expect(t.clauses.length, `${p.id} ${t.id}`).toBeGreaterThan(0);
  }
  expect(partners.reduce((n, p) => n + (p.inCoalition ? p.seats : 0), 0)).toBe(54);
});
it("names only communities and clauses that exist", () => {
  const ids = new Set(agreements.clauses.map((c) => c.id));
  for (const [slug, clauses] of Object.entries(data.communities)) {
    expect(slug in COMMUNITY_TOWNS, slug).toBe(true);
    for (const c of clauses) expect(ids.has(c), c).toBe(true);
  }
  expect(Object.keys(TOWN_GROUP_TITLES).sort()).toEqual(Object.keys(COMMUNITY_TOWNS).sort());
});
