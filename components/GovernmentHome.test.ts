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
import { hallData } from "@/lib/hall/build";
import { hallLangs } from "@/lib/hall/langs";
import { LANGS } from "@/lib/i18n";
import { EVENT_LINES } from "@/lib/i18n/what-changed";
import GovernmentHome from "./GovernmentHome";

const render = (lang: (typeof LANGS)[number], today = "2026-12-30") => renderToStaticMarkup(createElement(GovernmentHome, { lang, today }));

describe.each(LANGS)("%s government home", (lang) => {
  it("opens on the question and the hall, then the dates and the four questions, each with a way to its page", () => {
    const html = render(lang);
    for (const id of ["gh-who", hallLangs.includes(lang) ? "living-hall" : "government-chamber", "gh-lasts", "deadline-board", "gh-holds", "gh-strains", "gh-next", "gh-ends", "what-changed"]) expect(html).toContain(`data-testid="${id}"`);
    expect(html.match(/<h1/g)).toHaveLength(1);
    const edition = lang === "en" ? "" : `/${lang}`;
    for (const page of ["/government#agreements", "/government/how-it-could-end", "/parties#opposition", "/government#gio-tensions", "/government#gio-dates", "/coalition-builder", "/coalition-builder/get-to-may-9"]) expect(html).toContain(`href="${edition}${page}"`);
    expect(html).not.toMatch(/undefined|NaN/);
  });
  it("puts today's question and answer in the page itself, so the words never wait for the hall's record", () => {
    if (!hallLangs.includes(lang)) return;
    const html = render(lang), now = hallData(lang, "2026-12-30").stops.find((s) => s.id === "now")!;
    for (const words of [now.t, now.s, now.when]) expect(html).toContain(renderToStaticMarkup(createElement("p", null, words)).slice(2, -3));
  });
  it("draws every seat of the plain hall in the finished picture, so nothing waits for a script", () => {
    if (hallLangs.includes(lang)) return;
    const html = render(lang), hall = html.slice(html.indexOf("gc-hall"), html.indexOf("gc-pick"));
    expect(hall.match(/<circle/g)).toHaveLength(120);
    expect(hall).toContain("<b>62</b>");
    expect(html.match(/<button[^>]*aria-pressed="false"/g)).toHaveLength(6);
  });
  it("drops the budget deadline and the game once its last day has passed", () => {
    expect(render(lang, "2027-05-09")).toContain("get-to-may-9");
    expect(render(lang, "2027-05-10")).not.toContain("get-to-may-9");
  });
  it("has a place on the page for every link from What changed", () => {
    const html = render(lang);
    for (const { home } of Object.values(EVENT_LINES)) if (home.startsWith("#")) expect(html).toContain(`id="${home.slice(1)}"`);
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
