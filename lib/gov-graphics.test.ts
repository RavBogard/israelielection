import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { BudgetLink, KeyDates, PartnerLeaves, RoleBar, SeatsByRole, TensionMap } from "@/components/gov-graphics";
import { budgetLink, clauseOf, houseState, keyDates, partnerLoss, tensionColumns, tensionRows } from "./gov-graphics";
import { governmentInOffice as g, seatsOf } from "./government-in-office";
import { GOV_GRAPHICS } from "./i18n/gov-graphics";
import { daysBetween } from "./gov-days";
import { LANGS } from "./i18n";
import { houseMap } from "./house-map";
import { listToday } from "./compare-house";
import { sittingCabinet, sittingRoles, withoutPartner } from "./sitting-house";
import { withSince } from "./party-history-since";
import history from "@/data/party-history.json";
import type { PartyHistory } from "./party-history";

const today = "2026-12-30";

describe("government infographics", () => {
  it("puts every governing party and Ra'am on the tension map, each on one side at most", () => {
    const expected = g.factions.filter((f) => f.role === "coalition" || f.role === "support").map((f) => f.id);
    expect([...tensionColumns].sort()).toEqual([...expected].sort());
    for (const r of tensionRows) {
      const sides = [...(r.a ?? []), ...(r.b ?? [])];
      expect(new Set(sides).size, r.id).toBe(sides.length);
      for (const id of [...sides, ...(r.via ?? []), ...Object.keys(r.counts ?? {})]) expect(tensionColumns, r.id).toContain(id);
      expect(r.sources.length, r.id).toBeGreaterThan(0);
    }
  });
  it("covers the disputes the government page describes", () => {
    expect(tensionRows.map((r) => r.id).sort()).toEqual(g.tensions.map((t) => t.id).sort());
  });
  it("counts the same coalition rebels as the confidence vote", () => {
    const rebels = Object.values(tensionRows.find((r) => r.id === "rebels")!.counts!).reduce((a, b) => a + b, 0);
    expect(seatsOf("coalition") + seatsOf("support") - rebels).toBe(g.vote.for);
  });
  it("measures the budget's window from the dates on record", () => {
    const b = budgetLink();
    expect(b.window).toBe(daysBetween(b.law, b.budget));
    expect(daysBetween("2027-03-10", "2027-05-09")).toBe(60);
    expect(b.billLast > b.budget).toBe(true);
    expect(b.released).toBe("2027-04-23");
  });
  it("says whether the coalition needs outside support", () => {
    expect(houseState().state).toBe("withSupport");
    const joined = { ...g, factions: g.factions.map((f) => (f.id === "raam" ? { ...f, role: "coalition" as const } : f)) };
    expect(houseState(joined).state).toBe("majority");
  });
  it.each(LANGS)("words every date and dispute, and draws every figure, in %s", (lang) => {
    const t = GOV_GRAPHICS[lang];
    for (const r of tensionRows) expect(t.tensions.rows[r.id]?.title, r.id).toBeTruthy();
    if (lang !== "en") for (const d of keyDates()) expect(t.dates.titles[d.id], d.id).toBeTruthy();
    const seats = renderToStaticMarkup(createElement(SeatsByRole, { lang }));
    expect(seats.match(/<rect class="c pstroke gg-/g)).toHaveLength(120);
    expect(renderToStaticMarkup(createElement(RoleBar, { lang }))).toContain("sb-maj");
    expect(renderToStaticMarkup(createElement(TensionMap, { lang })).match(/<td/g)).toHaveLength(tensionRows.length * tensionColumns.length);
    expect(renderToStaticMarkup(createElement(BudgetLink, { lang, today }))).toContain('type="range"');
    expect(renderToStaticMarkup(createElement(KeyDates, { lang, today }))).not.toContain("undefined");
  });
  it("takes each partner's seats away once, and says how far below 61 that leaves the government", () => {
    const loss = partnerLoss();
    expect(loss.total).toBe(seatsOf("coalition") + seatsOf("support"));
    for (const r of loss.rows) {
      expect(loss.total - r.left, r.id).toBe(g.factions.find((f) => f.id === r.id)!.seats);
      expect(r.short, r.id).toBe(Math.max(0, 61 - r.left));
    }
    for (const lang of LANGS) {
      const html = renderToStaticMarkup(createElement(PartnerLeaves, { lang }));
      expect(html).not.toContain("undefined");
      // The Coalition Builder opens on today's Knesset in English only.
      expect(html.includes("coalition-builder"), lang).toBe(lang === "en");
    }
  });
  it("opens the builder without the partner that left, and with everyone else in place", () => {
    for (const id of [...sittingCabinet]) expect(new URLSearchParams(withoutPartner(id).split("?")[1]).toString()).not.toMatch(new RegExp(`(^|[=,&]|%2C)${id}(%2C|,|&|:|%3A|$)`));
    expect(Object.keys(sittingRoles).length).toBeGreaterThan(0);
  });
  it("cites a clause with a number and a source for every dispute the agreements settle", () => {
    const cited = tensionRows.filter((r) => r.clause);
    expect(cited.length).toBeGreaterThan(0);
    for (const r of cited) expect(clauseOf(r), r.id).toMatchObject({ number: expect.stringMatching(/^\d+$/), source: { url: expect.stringMatching(/^https:/) } });
  });
  it.each(LANGS)("maps the whole sitting Knesset and carries the splits into the histories, in %s", (lang) => {
    const map = houseMap(lang);
    expect(map.factions.reduce((n, f) => n + f.seats, 0)).toBe(120);
    expect(map.groups.reduce((n, r) => n + r.seats, 0)).toBe(120);
    const plain = history.histories as PartyHistory[], rows = withSince(plain, lang);
    expect(rows.filter((h, i) => h.events.length > plain[i].events.length).map((h) => h.id).sort()).toEqual(["byachad", "rz"]);
  });
  it("puts a list that split on no side, and one without seats outside the Knesset", () => {
    expect(listToday("byachad").side).toBe("split");
    expect(listToday("shas").seats).toBe(g.factions.find((f) => f.id === "shas")!.seats);
  });
  it("never shows a past deadline as still ahead or as met", () => {
    const html = renderToStaticMarkup(createElement(KeyDates, { today: "2027-05-10" }));
    expect(html).toContain(GOV_GRAPHICS.en.dates.state.passed);
    expect(html).not.toContain("gg-bar");
  });
});
