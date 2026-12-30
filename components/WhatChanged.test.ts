import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { LANGS, type Lang } from "@/lib/i18n";
import { EVENT_LINES } from "@/lib/i18n/what-changed";
import { personName } from "@/lib/i18n/standing-home";
import { recent } from "@/lib/timeline-26";
import WhatChanged from "./WhatChanged";

const render = (lang: Lang, today = "2026-12-30") => renderToStaticMarkup(createElement(WhatChanged, { lang, page: "home", today }));

describe("what changed", () => {
  it("shows the newest three events, newest first, and none from the future", () => {
    const dates = [...render("en").matchAll(/dateTime="([\d-]+)"/g)].map((m) => m[1]);
    expect(dates).toEqual(recent.events.map((e) => e.date).filter((d) => d <= "2026-12-30").slice(-3).reverse());
    expect([...render("en", "2026-12-21").matchAll(/dateTime="([\d-]+)"/g)][0][1]).toBe("2026-12-21");
  });
  it("marks a line as English where an edition has no wording for it", () => {
    for (const lang of LANGS.filter((l) => l !== "en")) for (const e of recent.events) {
      const html = render(lang, e.date), known = !!EVENT_LINES[e.source.url]?.text[lang];
      if (!known && recent.events.filter((x) => x.date <= e.date).at(-1) === e) expect(html).toContain('<p lang="en" dir="ltr">');
    }
  });
  it("names the prime minister in the reader's language when the Knesset's record gives the Hebrew name", () => {
    expect(personName("גדי איזנקוט", "en")).toBe("Gadi Eisenkot");
    expect(personName("Gadi Eisenkot", "he")).toBe("גדי איזנקוט");
    expect(personName("Someone Else", "de")).toBe("Someone Else");
  });
});
