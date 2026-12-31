import "@/lib/i18n/ar/register";
import "@/lib/i18n/fa/register";
import "@/lib/i18n/de/register";
import "@/lib/i18n/fr/register";
import "@/lib/i18n/zh/register";
import { describe, expect, it } from "vitest";
import type { Vote } from "@/lib/government-endings";
import { LANGS } from "@/lib/i18n";
import { hallData, places, type Seat, type Stop } from "./build";

const TODAY = "2026-12-31", D = hallData("en", TODAY), stop = (id: string) => D.stops.find((s) => s.id === id)!;
const cast = (s: Stop, c: string) => s.seats!.filter((x) => x[3] === c).length;
const now = stop("now"), unit = ([, m, p]: Seat) => (m && D.rebels.includes(m) ? "rebels" : p);
const tally = (side: Record<string, Vote>) => (["for", "against"] as const).map((v) => now.seats!.filter((s) => side[unit(s)] === v).length);

describe("the hall", () => {
  it("fills 120 places on every date", () => {
    expect(places()).toHaveLength(120);
    for (const s of D.stops) {
      if (s.parts) expect([s.id, s.parts.reduce((a, p) => a + p[2], 0)]).toEqual([s.id, 120]);
      if (s.seats) { expect([s.id, s.seats.length]).toEqual([s.id, 120]); const at = s.seats.map((x) => x[0]).filter((k) => k >= 0); expect(new Set(at).size).toBe(at.length); }
      if (s.parts && s.co != null && !s.unknown) expect([s.id, s.parts.filter((p) => p[3] === "c").reduce((a, p) => a + p[2], 0)]).toEqual([s.id, s.co]);
    }
    expect(D.stops.map((s) => s.id)).toHaveLength(new Set(D.stops.map((s) => s.id)).size);
  });
  // The titles and sentences give these numbers in words. When one fails, rewrite the sentence in every edition.
  it("counts today as the sentences do", () => {
    const seats = (r: string) => Object.values(D.party).filter((p) => p.r === r).reduce((a, p) => a + p.k, 0);
    expect(now.co).toBe(54); expect([seats("coalition"), seats("support")]).toEqual([54, 8]);
    expect(Object.values(D.party).filter((p) => p.r === "coalition")).toHaveLength(5);
    expect(now.seats!.filter((s) => ["raam", "utj", "rebels"].includes(unit(s)))).toHaveLength(17);
    expect(now.seats!.filter((s) => unit(s) === "utj")).toHaveLength(5);
    expect(D.rebels).toHaveLength(4);
  });
  it("counts the recorded votes as the sentences do", () => {
    const votes = { v46858: [58, 50], v46914: [59, 40], v46956: [58, 42], v46959: [40, 0], v46960: [55, 40], v46965: [61, 44], v46978: [38, 0], v2021: [60, 59] };
    for (const [id, [f, a]] of Object.entries(votes)) expect([id, cast(stop(id), "f"), cast(stop(id), "a")]).toEqual([id, f, a]);
    expect(stop("t-draft-arrests").counts).toEqual([49, 63]); expect(stop("t-judges").counts).toEqual([65, 44]);
    expect(stop("v46978").seats!.filter((s) => s[3] === "f" && D.party[s[2]].r === "coalition").map((s) => s[2])).toEqual(["yashar"]);
    expect(stop("v46858").seats!.filter((s) => s[3] === "f" && s[2] === "raam")).toHaveLength(8);
  });
  it("does the arithmetic of each turning point as the sentences do", () => {
    const forks = Object.fromEntries(D.stops.filter((s) => s.forks).map((s) => [s.id, s.forks!.map((f) => tally(f.side))]));
    expect(forks["f-any"].map((f) => f[0])).toEqual([56, 64]);
    expect(forks["f-raam"]).toEqual([[58, 51], [50, 51]]);
    expect(forks["f-law"]).toEqual([[58, 51], [53, 56]]);
    expect(forks["f-budget"]).toEqual([[58, 51], [45, 56]]);
  });
  it("counts what the parties said as the sentences do", () => {
    const say = (id: string) => D.issues.find((i) => i.id === id)!, by = (id: string, only?: string) => { const n: Record<string, number> = {}; for (const [p, q] of Object.entries(say(id).pos)) if (!only || D.party[p].r === only) n[q.stance ?? "-"] = (n[q.stance ?? "-"] ?? 0) + D.party[p].k; return n; };
    expect(Object.values(by("i-draft", "coalition"))).toContain(47); const wed = by("i-marriage", "coalition"); expect(wed["civil-local"] + wed["civil-pluralist"]).toBe(47); expect(Object.values(by("i-inquiry"))).toContain(59);
    expect(say("i-westbank").pos.utj.stance).toBeNull(); expect(new Set(Object.entries(say("i-westbank").pos).filter(([p, q]) => D.party[p].r === "coalition" && q.stance).map(([, q]) => q.stance)).size).toBe(3);
  });
  it("drops each date ahead once it has passed", () => {
    const later = hallData("en", "2027-05-10").stops.map((s) => s.id);
    for (const id of ["f-raam", "f-law", "f-budget", "f-empty"]) expect(later).not.toContain(id);
  });
  it.each(LANGS)("has every word in %s", (lang) => { expect(JSON.stringify(hallData(lang, TODAY))).not.toMatch(/undefined|NaN|\{\w+\}"?:?null/); });
});
