import "@/lib/i18n/ar/register";
import "@/lib/i18n/fa/register";
import "@/lib/i18n/de/register";
import "@/lib/i18n/fr/register";
import "@/lib/i18n/zh/register";
import { describe, expect, it } from "vitest";
import { LANGS } from "@/lib/i18n";
import { hallData } from "./build";
import { findMoment, isRetired, mixQuery, moments, momentSlug, momentWords, readMix } from "./moments";
import { seating, titleLines } from "./picture";

const D = hallData("en", "2026-12-31"), slugs = moments(D).map((m) => momentSlug(m)!), at = (slug: string) => findMoment(D, slug)!;
/** People have been sent these addresses. Add to the list; never change or remove a line. */
const SENT = ["1992-07-13", "2001-03-07", "2006-05-04", "2006-11", "2021-06-13", "2022-06-13", "2023-10-11", "2026-10-27", "2026-11-25", "2026-12-10", "2026-12-21", "2026-12-21-war-damage", "2026-12-28",
  "turning-points", "any-day", "any-day-raam-joins", "raam-decision", "raam-decision-stays", "draft-law", "draft-law-utj-stays", "budget-deadline", "budget-deadline-both-turn", "no-budget",
  "yeshiva-draft", "yeshiva-draft-signed", "october-7-inquiry", "october-7-inquiry-signed", "civil-marriage", "civil-marriage-signed", "west-bank", "west-bank-signed"];

describe("the address of a moment", () => {
  it("is one plain name for each, and leads back to the same moment", () => {
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const m of moments(D)) { const slug = momentSlug(m)!; expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/); expect(findMoment(D, slug)).toEqual(m); }
  });
  it("still opens every address already sent, now or after its date has passed", () => {
    const later = hallData("en", "2027-05-10");
    for (const slug of SENT) { expect([slug, !!at(slug)]).toEqual([slug, true]); expect([slug, !!findMoment(later, slug) || isRetired(slug)]).toEqual([slug, true]); }
    expect(isRetired("nonsense")).toBe(false);
  });
  it("is the same in every edition, with words of its own", () => {
    for (const lang of LANGS) { const E = hallData(lang, "2026-12-31"); expect(moments(E).map((m) => momentSlug(m))).toEqual(slugs); for (const m of moments(E)) for (const w of Object.values(momentWords(E, m))) expect(w.length).toBeGreaterThan(1); }
  });
  it("carries a reader's own mix, and ignores one that makes no sense", () => {
    const base = D.stops.find((s) => s.id === "f-raam")!.forks![1].side, mine = { ...base, utj: "against", jl: "for" } as typeof base;
    expect(readMix(base, mixQuery(base, mine))).toEqual(mine);
    for (const q of [null, "", "utj", "nobody.for", "utj.maybe", "constructor.for"]) expect(readMix(base, q)).toBeNull();
  });
});

describe("the preview picture", () => {
  const count = (slug: string) => { const s = seating(D, at(slug)); return s.kind === "sides" ? [s.for.length, s.against.length, s.out.length, s.gone.length] : s.kind === "house" ? [s.count, s.seats.filter((x) => x.style === "solid").length] : s.groups.map((g) => g.seats.length); };
  it("sets every title in at most three lines that fit the middle square", () => {
    for (const lang of ["en", "he", "de", "fr"] as const) { const E = hallData(lang, "2026-12-31"); for (const m of moments(E)) { const { title } = momentWords(E, m), { lines, size } = titleLines(title); expect(lines.join(" ")).toBe(title); expect(lines.length).toBeLessThan(4); for (const l of lines) expect(l.length * size * 0.53).toBeLessThanOrEqual(584); } }
  });
  it("seats all 120 at every moment", () => {
    for (const m of moments(D)) { const s = seating(D, m), n = s.kind === "house" ? s.seats.length : s.kind === "sides" ? s.for.length + s.against.length + s.out.length + s.gone.length : s.groups.reduce((a, g) => a + g.seats.length, 0); expect([momentSlug(m), n]).toEqual([momentSlug(m), m.stop.kind === "empty" ? 0 : 120]); }
  });
  it("counts as the sentence under the title does", () => {
    expect(count("2021-06-13")).toEqual([60, 59, 1, 0]);
    expect(count("2026-12-10").slice(0, 2)).toEqual([58, 50]);
    expect(count("2026-11-25").slice(0, 2)).toEqual([49, 63]);
    expect(count("raam-decision").slice(0, 2)).toEqual([50, 51]);
    expect(count("raam-decision-stays").slice(0, 2)).toEqual([58, 51]);
    expect(count("any-day-raam-joins")[0]).toBe(64);
    expect(count("2012-05-08")).toEqual([94, 94]);
    expect(count("turning-points")).toEqual([null, 17]);
    expect(count("civil-marriage-signed").slice(0, 2)).toEqual([54, 66]);
  });
});

describe("the moment pages", () => {
  // The live site reads the seat count on each request. A page with an empty generateStaticParams
  // is treated as prebuilt, and doing that there answers every address with a 500 (seen 2026-12-31).
  it("are not declared as prebuilt in any language", async () => {
    const { globSync, readFileSync } = await import("node:fs");
    const pages = globSync("app/**/seats/*/page.tsx");
    expect(pages).toHaveLength(7);
    for (const page of pages) expect(readFileSync(page, "utf8")).not.toMatch(/export (const|function) generateStaticParams/);
  });
});
