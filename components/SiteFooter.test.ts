import { describe, expect, it } from "vitest";
import { HE_NAV_UTILITIES } from "@/lib/i18n/chrome";
import { NAV_UTILITIES } from "@/lib/site";
import { footerLinks } from "./SiteFooter";

describe("the footer's links", () => {
  it("holds only the pages the masthead does not: the election, reporters and About", () => {
    expect(footerLinks(NAV_UTILITIES, true).map((n) => n.href)).toEqual(["/results", "/widgets", "/about"]);
    expect(footerLinks(HE_NAV_UTILITIES, true).map((n) => n.href)).toEqual(["/he/results", "/he/widgets", "/he/about"]);
  });
  it("leaves the election out while a campaign is on", () => {
    expect(footerLinks(NAV_UTILITIES, false).map((n) => n.href)).toEqual(["/widgets", "/about"]);
  });
});
