import "@/lib/i18n/ar/register";
import "@/lib/i18n/fa/register";
import "@/lib/i18n/de/register";
import "@/lib/i18n/fr/register";
import "@/lib/i18n/zh/register";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import opposition from "@/data/opposition.json";
import { tensionRows } from "@/lib/gov-graphics";
import { governmentInOffice as g, seatsOf } from "@/lib/government-in-office";
import { LANGS } from "@/lib/i18n";
import GovernmentHome from "./GovernmentHome";

const render = (lang: (typeof LANGS)[number], today = "2026-12-30") => renderToStaticMarkup(createElement(GovernmentHome, { lang, today }));

describe.each(LANGS)("%s government home", (lang) => {
  it("answers the five questions, each with its graphic and a way to its page", () => {
    const html = render(lang);
    for (const id of ["gh-who", "gh-holds", "gh-strains", "gh-next", "gh-ends", "gg-seats", "gg-leaves", "gg-tensions", "gg-dates", "gh-meter"]) expect(html).toContain(`data-testid="${id}"`);
    expect(html.match(/<h1/g)).toHaveLength(1);
    const original = lang === "en" ? "" : "?original=en";
    for (const page of ["/government/agreements", "/government/how-it-could-end", "/opposition"]) expect(html).toContain(`href="${page}${original}"`);
    expect(html).toContain(`href="/government${original}#gio-tensions"`);
    expect(html).toContain(`href="${lang === "en" ? "" : `/${lang}`}/coalition-builder"`);
    expect(html).not.toMatch(/undefined|NaN/);
  });
  it("drops the budget route once its last day has passed", () => {
    expect(render(lang, "2027-05-09").match(/<dt/g)).toHaveLength(8);
    expect(render(lang, "2027-05-10").match(/<dt/g)).toHaveLength(7);
  });
});

/** Sentences written out in every edition, so the record cannot move away from them unnoticed. */
describe("facts the wording rests on", () => {
  it("needs every party for 61", () => {
    const votes = seatsOf("coalition") + seatsOf("support");
    expect(votes).toBe(62);
    for (const f of g.factions.filter((x) => x.role === "coalition" || x.role === "support")) expect(votes - f.seats).toBeLessThan(61);
  });
  it("sets UTJ against the other four coalition parties on the draft and on religion", () => {
    const four = g.factions.filter((f) => f.role === "coalition" && f.id !== "utj").map((f) => f.id).sort();
    expect(four).toHaveLength(4);
    for (const id of ["draft", "religion"]) {
      const row = tensionRows.find((r) => r.id === id)!;
      expect(row.a).toEqual(["utj"]);
      expect([...row.b!].sort()).toEqual(four);
    }
  });
  it("would have lost the vote had the Joint List voted against, and faces a bloc of 46", () => {
    expect(g.vote).toMatchObject({ for: 58, against: 50, abstained: 11 });
    expect(g.factions.find((f) => f.id === "jl")).toMatchObject({ seats: 11, role: "abstained" });
    const bloc = opposition.camps.find((c) => c.id === "netanyahu")!.factions;
    expect(g.factions.filter((f) => bloc.includes(f.id)).reduce((a, f) => a + f.seats, 0)).toBe(46);
  });
});
