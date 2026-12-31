import { describe, expect, it } from "vitest";
import { HE_NAV_GROUPS, HE_NAV_UTILITIES } from "@/lib/i18n/chrome";
import { NAV_GROUPS, NAV_UTILITIES } from "@/lib/site";
import { footerLinks } from "./SiteFooter";

const hrefs = (l: ReturnType<typeof footerLinks>) => [l.sections.map((n) => n.href), l.site.map((n) => n.href)];

describe("the footer's links", () => {
  it("leads with Start here and one page per menu group, then the utilities", () => {
    const [sections, site] = hrefs(footerLinks(NAV_GROUPS, NAV_UTILITIES, true, true));
    expect(sections).toEqual(["/start", "/government", "/parties", "/issues", "/results", "/how-it-works"]);
    expect(site).toEqual(NAV_UTILITIES.map((n) => n.href).filter((h) => h !== "/start"));
    expect(site).toContain("/resources");
  });
  it("offers the polls, not results, while a campaign is on", () => {
    expect(hrefs(footerLinks(NAV_GROUPS, NAV_UTILITIES, false, false))[0]).toContain("/polls");
    expect(hrefs(footerLinks(NAV_GROUPS, NAV_UTILITIES, false, false))[0]).not.toContain("/results");
  });
  it("leaves the party list and the home link out in Hebrew", () => {
    const [sections, site] = hrefs(footerLinks(HE_NAV_GROUPS, HE_NAV_UTILITIES, true, true));
    expect(sections).toEqual(["/he/start", "/he/government", "/he/parties", "/he/issues", "/he/results", "/he/how-it-works"]);
    expect(site).not.toContain("/he");
  });
});
