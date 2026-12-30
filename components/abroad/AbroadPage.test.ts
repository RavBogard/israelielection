import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import data from "@/data/abroad.json";
import { agreements } from "@/lib/coalition-agreements";
import { governmentInOffice } from "@/lib/government-in-office";
import AbroadPage from "./AbroadPage";

describe("what the government means abroad", () => {
  it("places every subject under one state, links it from the overview, and sources it", () => {
    const html = renderToStaticMarkup(createElement(AbroadPage, {}));
    for (const x of data.topics) {
      expect(data.statuses.map((s) => s.id)).toContain(x.status);
      expect(html).toContain(`href="#${x.id}"`);
      expect(html).toContain(`<h2 id="${x.id}"`);
      expect(x.sources.length).toBeGreaterThan(0);
      for (const s of x.sources) expect(s.date <= data.checked, s.url).toBe(true);
      for (const r of x.refs) expect(agreements.docs.map((d) => d.id)).toContain(r.doc);
    }
  });
  it("rests on dates the government pages still carry", () => {
    // The page says "by May 9" and "about March 10" in words: when either moves, rewrite the sentence in all seven languages.
    expect(governmentInOffice.dates.find((d) => d.id === "budget")!.date).toBe("2027-05-09");
    expect(new Date(Date.parse(governmentInOffice.sworn) + 90 * 86_400_000).toISOString().slice(0, 10)).toBe("2027-03-10");
  });
});
