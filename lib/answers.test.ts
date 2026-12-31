import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { answersFor, type AnswerPage } from "./answers";
import { parties } from "./data";
import { unfold } from "./folds";
import { governmentInOffice as g, seatsOf } from "./government-in-office";
import { budgetDeadline } from "./government-endings";
import { SECTION_SEARCH } from "./page-meta";
import { ORIGIN_FIRST, partySearch } from "./party-search";
import { electionMetadata } from "./reference/metadata";

const PAGES: AnswerPage[] = ["/government", "/government/how-it-could-end", "/results", "/how-it-works/who-votes"];
const today = "2026-12-31";

describe("quick answers", () => {
  it("are short questions with a source each, and lead to pages that exist", () => {
    for (const page of PAGES) for (const x of answersFor(page, today)) {
      expect(x.q.endsWith("?"), x.q).toBe(true);
      expect(x.a.length, x.q).toBeLessThanOrEqual(330);
      expect(x.a, x.q).not.toMatch(/undefined|NaN|\.\.|!\./);
      expect(x.sources.length, x.q).toBeGreaterThan(0);
      if (!x.more) continue;
      const to = unfold(x.more.href).split("#")[0];
      expect(to).not.toBe(page);
      expect(existsSync(`app/(en)${to}/page.tsx`) || existsSync(`content/${to.slice(1).replace("how-it-works", "guides")}.mdx`), to).toBe(true);
    }
  });
  it("name every faction on its own side, and the coalition's total", () => {
    const by = (q: RegExp) => answersFor("/government", today).find((x) => q.test(x.q))!.a;
    const inside = by(/coalition/), outside = by(/opposition/);
    for (const f of g.factions) {
      if (f.role === "coalition") expect(inside).toContain(`${f.name} (${f.seats})`);
      if (f.role === "opposition") expect(outside).toContain(`${f.name} (${f.seats})`);
    }
    expect(inside).toContain(`${seatsOf("coalition")} of the 120`);
  });
  it("stop speaking of the budget as ahead once its last day has gone", () => {
    const text = (day: string) => answersFor("/government/how-it-could-end", day).map((x) => x.q + x.a).join(" ");
    expect(text(budgetDeadline)).toContain("budget");
    expect(text("2027-05-10")).not.toContain("budget");
  });
});

describe("search titles", () => {
  it("give every party its own title and a description that fits", () => {
    const all = parties.map((p) => partySearch(p));
    expect(new Set(all.map((x) => x.title)).size).toBe(parties.length);
    for (const x of all) { expect((x.title as string).length, x.title as string).toBeLessThanOrEqual(70); expect(x.description!.length, x.description!).toBeLessThanOrEqual(215); }
    for (const id of ORIGIN_FIRST) expect(parties.find((p) => p.id === id)?.who[0].source, id).toBeTruthy();
  });
  it("fit the section pages", () => {
    for (const x of Object.values(SECTION_SEARCH)) { expect(x.title.length, x.title).toBeLessThanOrEqual(65); expect(x.description.length, x.title).toBeLessThanOrEqual(165); }
  });
  it("tell the two 2019 elections apart in every language, and send an alias to its own address", () => {
    for (const lang of ["en", "he", "de", "zh"] as const) expect(electionMetadata("il-knesset-21", lang).title).not.toBe(electionMetadata("il-knesset-22", lang).title);
    expect(electionMetadata("2022", "en").alternates!.canonical).toBe("/elections/il-knesset-25");
  });
});
