import { describe, expect, it } from "vitest";
import nextConfig from "../next.config";
import { finalResult } from "./final-result";
import { campaignArchived, decidedSeats } from "./campaign-archive";
import { NAV } from "./site";
import { scorecardFor } from "@/components/forecast/ForecastScorecard";
import type { SharedSeatContext } from "./election-lifecycle/types";

describe("pages folded or archived (Daniel, 2026-12-30)", () => {
  it("keeps every old address working, in every edition", async () => {
    type Config = { redirects?: () => Promise<{ source: string; destination: string; permanent?: boolean }[]> };
    const raw = nextConfig as unknown as Config | ((phase: string, ctx: unknown) => Promise<Config>);
    const config = typeof raw === "function" ? await raw("phase-production-build", { defaultConfig: {} }) : raw;
    const rules = (await config.redirects?.()) ?? [];
    for (const [from, to] of [["/policies", "/issues"], ["/policies/:id", "/issues/:id"], ["/changes", "/government"], ["/reference", "/resources"], ["/elections", "/results"]]) {
      expect(rules).toContainEqual({ source: from, destination: to, permanent: false });
      expect(rules).toContainEqual({ source: `/:lang(he|ar|fa|de|fr|zh)${from}`, destination: `/:lang${to}`, permanent: false });
      expect(NAV.map((n) => n.href)).not.toContain(from);
    }
    // The archived pages keep their own addresses.
    for (const p of ["/polls", "/forecast", "/ballot"]) expect(rules.map((r) => r.source)).not.toContain(p);
  });
  it("scores the forecast against the final result when the automatic record missed it, and not before", () => {
    const before = Date.parse("2026-11-03T12:00:00Z"), after = Date.parse("2026-12-30T12:00:00Z");
    expect([campaignArchived(before), campaignArchived(after)]).toEqual([false, true]);
    expect(decidedSeats(null, before)).toBeNull();
    const seats = decidedSeats(null, after)!;
    expect(Object.values(seats.pointSeats).reduce((a, b) => a + b, 0)).toBe(120);
    const card = scorecardFor(seats)!;
    expect(card.certifiedOn).toBe(finalResult.certified);
    expect(card.blocs.reduce((n, b) => n + b.actual, 0)).toBe(120);
    const official = { ...seats, revision: "automatic" } as SharedSeatContext;
    expect(decidedSeats(official, after)).toBe(official);
  });
});

it("takes the addresses people type without a hyphen to the tool, in every language", async () => {
  const { redirects } = nextConfig as unknown as { redirects: () => Promise<{ source: string; destination: string }[]> }, list = await redirects();
  for (const [from, to] of [["/coalitionbuilder", "/coalition-builder"], ["/coalition", "/coalition-builder"], ["/votemap", "/vote-map"]])
    for (const at of ["", "/:lang"]) expect(list.some((r) => r.source.replace(/\(.*?\)/, "") === `${at}${from}` && r.destination === `${at}${to}`), `${at}${from}`).toBe(true);
});
