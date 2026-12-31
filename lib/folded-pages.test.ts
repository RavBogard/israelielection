import { describe, expect, it } from "vitest";
import nextConfig from "../next.config";
import { finalResult } from "./final-result";
import { campaignArchived, decidedSeats } from "./campaign-archive";
import { existsSync } from "node:fs";
import { FOLDS, RETURNS } from "./folds";
import { editionPath, LANGS } from "./i18n";
import { NAV } from "./site";
import { scorecardFor } from "@/components/forecast/ForecastScorecard";
import type { SharedSeatContext } from "./election-lifecycle/types";

describe("pages folded or archived (Daniel, 2026-12-30)", () => {
  it("keeps every old address working, in every edition", async () => {
    type Config = { redirects?: () => Promise<{ source: string; destination: string; permanent?: boolean }[]> };
    const raw = nextConfig as unknown as Config | ((phase: string, ctx: unknown) => Promise<Config>);
    const config = typeof raw === "function" ? await raw("phase-production-build", { defaultConfig: {} }) : raw;
    const rules = (await config.redirects?.()) ?? [];
    for (const [from, to] of [["/policies", "/issues"], ["/policies/:id", "/issues/:id"], ["/changes", "/government"], ["/reference", "/search#pages"], ["/elections", "/results"]]) {
      expect(rules).toContainEqual({ source: from, destination: to, permanent: true });
      expect(rules).toContainEqual({ source: `/:lang(he|ar|fa|de|fr|zh)${from}`, destination: `/:lang${to}`, permanent: true });
      expect(NAV.map((n) => n.href)).not.toContain(from);
    }
  });
  it("sends every folded page, in every language, to a page that exists and never to another folded one", async () => {
    const rules = await (nextConfig as unknown as { redirects: () => Promise<{ source: string; destination: string; permanent?: boolean }[]> }).redirects();
    for (const [from, to] of Object.entries(FOLDS)) {
      expect(rules).toContainEqual({ source: from, destination: to, permanent: !RETURNS.has(from) });
      expect(rules).toContainEqual({ source: `/:lang(he|ar|fa|de|fr|zh)${from}`, destination: `/:lang${to === "/" ? "" : to}`, permanent: !RETURNS.has(from) });
      const page = to.split("#")[0];
      expect(FOLDS[page], to).toBeUndefined();
      for (const lang of LANGS) {
        const root = lang === "en" ? "app/(en)" : `app/(${lang})/${lang}`;
        expect(existsSync(`${root}${page}/page.tsx`), `${lang}${page}`).toBe(true);
        expect(existsSync(`${root}${from}/page.tsx`), `${lang}${from}`).toBe(false);
        expect(editionPath(from, lang)).toBe(lang === "en" ? to : `/${lang}${to === "/" ? "" : to}`);
      }
      expect(NAV.map((n) => n.href)).not.toContain(from);
    }
    expect(editionPath("/polls?poll=x#browser", "de")).toBe("/de/results?poll=x#polls");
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
