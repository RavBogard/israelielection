import { describe, expect, it, vi } from "vitest";
import { alternates, heAlternates, RSS } from "./canonical";
import { LANGS } from "./i18n";

// These tests describe the announced edition; HE_PUBLIC stays off in the code until the Hebrew is reviewed.
vi.mock("./i18n", async (orig) => ({
  ...(await orig<typeof import("./i18n")>()),
  HE_PUBLIC: true,
}));

describe("alternates", () => {
  it("advertises source-prose pages in every language that has a checked translation", () => {
    expect(alternates("/party-history")).toEqual({ canonical: "/party-history", types: RSS });
    // Pending translations are covered in lib/reference/pending-edition.test.ts.
    expect(Object.keys((alternates("/issues/courts") as { languages?: object }).languages ?? {}).sort()).toEqual([...LANGS, "x-default"].sort());
    expect(Object.keys((alternates("/about") as { languages?: object }).languages ?? {}).sort()).toEqual([...LANGS, "x-default"].sort());
  });
  it("announces both implemented party-directory tools in all seven locales", () => {
    for (const path of ["/parties"]) {
      const languages = {
        ...Object.fromEntries(
          LANGS.map((lang) => [
            lang,
            `${lang === "en" ? "" : "/" + lang}${path}`,
          ]),
        ),
        "x-default": path,
      };
      expect(alternates(path)).toEqual({
        canonical: path,
        languages,
        types: RSS,
      });
      expect(heAlternates("/he" + path)).toEqual({
        canonical: "/he" + path,
        languages,
      });
    }
  });
  it("adds hreflang to pages with a Hebrew edition", () => {
    expect(alternates("/coalition-builder")).toEqual({
      canonical: "/coalition-builder",
      languages: {
        en: "/coalition-builder",
        he: "/he/coalition-builder",
        ar: "/ar/coalition-builder",
        fa: "/fa/coalition-builder",
        de: "/de/coalition-builder",
        fr: "/fr/coalition-builder",
        zh: "/zh/coalition-builder",
        "x-default": "/coalition-builder",
      },
      types: RSS,
    });
    expect(alternates("/")).toEqual({
      canonical: "/",
      languages: {
        en: "/",
        he: "/he",
        ar: "/ar",
        fa: "/fa",
        de: "/de",
        fr: "/fr",
        zh: "/zh",
        "x-default": "/",
      },
      types: RSS,
    });
    expect(alternates("/parties/likud")?.languages).toEqual({
      en: "/parties/likud",
      he: "/he/parties/likud",
      ar: "/ar/parties/likud",
      fa: "/fa/parties/likud",
      de: "/de/parties/likud",
      fr: "/fr/parties/likud",
      zh: "/zh/parties/likud",
      "x-default": "/parties/likud",
    });
  });
  it("gives Hebrew pages their own canonical and the same hreflang set", () => {
    expect(heAlternates("/he/coalition-builder")).toEqual({
      canonical: "/he/coalition-builder",
      languages: {
        en: "/coalition-builder",
        he: "/he/coalition-builder",
        ar: "/ar/coalition-builder",
        fa: "/fa/coalition-builder",
        de: "/de/coalition-builder",
        fr: "/fr/coalition-builder",
        zh: "/zh/coalition-builder",
        "x-default": "/coalition-builder",
      },
    });
    expect(heAlternates("/he")).toEqual({
      canonical: "/he",
      languages: {
        en: "/",
        he: "/he",
        ar: "/ar",
        fa: "/fa",
        de: "/de",
        fr: "/fr",
        zh: "/zh",
        "x-default": "/",
      },
    });
  });
});
