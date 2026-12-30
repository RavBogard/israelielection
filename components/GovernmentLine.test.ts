import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import "@/lib/i18n/fr/register";
import GovernmentLine from "./GovernmentLine";
import { governingSnapshot } from "@/lib/fixtures/standing-home";
import { seatsOf } from "@/lib/government-in-office";
import { standingGovernment } from "@/lib/standing-home";

const text = (html: string) => html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");

describe("the masthead's government line", () => {
  it("names the prime minister, the coalition's seats and its outside support, and links to the government page", () => {
    const g = standingGovernment(null, Date.parse("2026-12-30T12:00:00Z"))!;
    const html = renderToStaticMarkup(createElement(GovernmentLine, { government: g }));
    expect(html).toContain('href="/government"');
    expect(text(html)).toContain(g.person);
    expect(text(html)).toContain(`${seatsOf("coalition")} of 120 seats`);
    expect(text(html)).toContain(`Ra&#x27;am, ${seatsOf("support")} seats`);
  });
  it("leaves outside support out when the record names none, and links within the reader's edition", () => {
    const g = standingGovernment(governingSnapshot(), Date.parse("2026-12-30T12:00:00Z"))!;
    const html = renderToStaticMarkup(createElement(GovernmentLine, { government: g, lang: "fr" }));
    expect(html).toContain('href="/fr/government"');
    expect(html.match(/<li>/g)).toHaveLength(2);
  });
  it("sends other editions to the English page, marked, while the hand-checked record is only written up there", () => {
    const g = standingGovernment(null, Date.parse("2026-12-30T12:00:00Z"))!;
    const html = renderToStaticMarkup(createElement(GovernmentLine, { government: g, lang: "fr" }));
    expect(html).toContain('href="/government?original=en"');
    expect(html).toContain('hrefLang="en"');
  });
});
