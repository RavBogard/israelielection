import { describe, expect, it } from "vitest";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { editionPath, enPath } from "./i18n";
import { HE_NAV_MENU, HE_NAV_UNDER, HE_NAV_UTILITIES } from "./i18n/chrome";
import { activeNavPage, canonicalNavPaths, menuFor, visibleNavItems, withinNavPage } from "./navigation";
import { NAV, NAV_MENU, NAV_UNDER, NAV_UTILITIES } from "./site";

// English routes live in the app/(en) route group (two root layouts; Hebrew is app/(he)/he).
const EN = "app/(en)";
const hrefs = (l: readonly { href: string }[]) => l.map((n) => n.href);

describe("the site's pages (Daniel, 2026-12-31: 36 into 14)", () => {
  it("is home, nine menu pages, Search and three in the footer, with two pages beneath", () => {
    expect(hrefs(NAV_MENU)).toEqual(["/this-week", "/government/how-it-could-end", "/government", "/coalition-builder", "/parties", "/issues", "/vote-map", "/american-lens", "/how-it-works"]);
    expect(hrefs(NAV_UTILITIES)).toEqual(["/search", "/results", "/widgets", "/about"]);
    expect(hrefs(NAV_UNDER)).toEqual(["/coalition-builder/get-to-may-9", "/glossary"]);
    expect(1 + NAV_MENU.length + NAV_UTILITIES.length).toBe(14);
  });
  it("lists every first-level page that exists once, with a label and a description", () => {
    const pages = readdirSync(EN, { withFileTypes: true }).filter((d) => d.isDirectory() && existsSync(join(EN, d.name, "page.tsx")) && d.name !== "match" /* retired, redirects to /parties (Daniel, 2026-10-28) */).map((d) => `/${d.name}`);
    const nested = hrefs(NAV).filter((h) => h.split("/").length > 2);
    for (const h of nested) expect(existsSync(join(EN, h, "page.tsx")), h).toBe(true);
    expect([...hrefs(NAV)].sort()).toEqual([...pages, ...nested].sort());
    for (const n of NAV) {
      expect(n.label.length).toBeGreaterThan(2);
      expect(n.description.length).toBeGreaterThan(20);
      expect(n.description.length).toBeLessThan(70);
    }
  });
  it("marks the nearest menu page for a page beneath it, without prefix collisions", () => {
    expect(withinNavPage("/parties", "/parties/likud")).toBe(true);
    expect(withinNavPage("/issues", "/issues-old")).toBe(false);
    expect(activeNavPage(NAV_MENU, "/parties/likud")).toBe("/parties");
    expect(activeNavPage(NAV_MENU, "/government")).toBe("/government");
    expect(activeNavPage(NAV_MENU, "/government/how-it-could-end")).toBe("/government/how-it-could-end");
    expect(activeNavPage(NAV_MENU, "/how-it-works/seats")).toBe("/how-it-works");
    expect(activeNavPage(NAV_MENU, "/search")).toBeNull();
    expect(canonicalNavPaths(["/", "/teach#packets", "/teach", "/teach?role=learner", "/news/2026-10-05"])).toEqual(["/", "/teach", "/news/2026-10-05"]);
  });
  it("keeps the election page out of a campaign's links, and leads the menu with it through a count", () => {
    expect(hrefs(visibleNavItems(NAV_UTILITIES, false, "/"))).not.toContain("/results");
    expect(hrefs(visibleNavItems(NAV_UTILITIES, false, "/results"))).toContain("/results");
    expect(hrefs(visibleNavItems(NAV_UTILITIES, true, "/"))).toContain("/results");
    expect(hrefs(menuFor(NAV_MENU, NAV_UTILITIES, false))).toEqual(hrefs(NAV_MENU));
    expect(hrefs(menuFor(NAV_MENU, NAV_UTILITIES, true))).toEqual(["/results", ...hrefs(NAV_MENU)]);
  });
  it("keeps the Hebrew menus on the same pages in the same order", () => {
    for (const [he, en] of [[HE_NAV_MENU, NAV_MENU], [HE_NAV_UNDER, NAV_UNDER], [HE_NAV_UTILITIES, NAV_UTILITIES]] as const) {
      expect(hrefs(he).map(enPath)).toEqual(hrefs(en));
      for (const n of he) expect(editionPath(enPath(n.href), "he")).toBe(n.href);
    }
  });
});
