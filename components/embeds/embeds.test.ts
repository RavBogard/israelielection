import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { MAJORITY } from "@/lib/coalition";
import { mediumDate } from "@/lib/format";
import { watched } from "@/lib/government-endings";
import { governmentInOffice as g } from "@/lib/government-in-office";
import { LANGS } from "@/lib/i18n";
import { members, votes } from "@/lib/knesset";
import DeadlinesWidget from "./DeadlinesWidget";
import PartyWidget from "./PartyWidget";
import SeatsWidget from "./SeatsWidget";
import VoteWidget from "./VoteWidget";

const people = (html: string) => (html.match(/<svg class="pp /g) ?? []).length + (html.match(/<g class="pp /g) ?? []).length;

describe("the widgets' pictures", () => {
  it("says of every recorded vote whether it passed, by its own rule", () => {
    for (const v of votes) {
      const html = renderToStaticMarkup(createElement(VoteWidget, { vote: v, lang: "en" })), f = v.for.length, motion = v.kind === "noConfidence";
      expect(html, String(v.id)).toContain((motion ? f >= MAJORITY : f > v.against.length) ? "It passed" : "It failed");
      if (motion) expect(html).toContain(`${f} votes. It needed 61.`);
      const parties = new Set([...v.for.map((id) => `f${members.find((m) => m.id === id)!.faction}`), ...v.against.map((id) => `a${members.find((m) => m.id === id)!.faction}`)]).size;
      expect(people(html), String(v.id)).toBe(f + v.against.length + parties);
    }
  });
  it("draws all 120 members, and lights one party's own", () => {
    expect(people(renderToStaticMarkup(createElement(SeatsWidget, { lang: "en" })))).toBe(120 + g.factions.length);
    for (const f of g.factions) expect(renderToStaticMarkup(createElement(PartyWidget, { faction: f, lang: "en" })).match(/class="pp solid"/g)?.length, f.id).toBe(f.seats);
  });
  it("puts every deadline on the calendar, in every language", () => {
    for (const lang of LANGS) {
      const html = renderToStaticMarkup(createElement(DeadlinesWidget, { lang, today: "2027-01-02" }));
      expect(html.match(/ due"/g)?.length).toBe(watched.length);
      for (const w of watched) expect(html).toContain(mediumDate(w.step.date, lang));
      expect(html).not.toMatch(/\{(free|released|election|0|1)\}/);
    }
    // 23 days had gone by, December 10 to January 1.
    expect(renderToStaticMarkup(createElement(DeadlinesWidget, { lang: "en", today: "2027-01-02" })).match(/class="gone/g)?.length).toBe(23);
  });
});
