import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { LANGS } from "@/lib/i18n";
import { referenceDocuments, sourceForPath } from "@/lib/reference/catalog";
import { RELATED_PAGES } from "@/lib/related-pages";
import { FOLD_TITLES } from "@/lib/folds";
import { NAV } from "@/lib/site";
import RelatedLinks from "./RelatedLinks";

describe("related pages", () => {
  it("gives every article an entry, and only articles", () => {
    expect(Object.keys(RELATED_PAGES).sort()).toEqual(referenceDocuments.map((d) => d.path).sort());
  });

  it("links to pages that exist, never to the page itself and never twice", () => {
    for (const [path, related] of Object.entries(RELATED_PAGES)) {
      expect(new Set(related).size, path).toBe(related.length);
      expect(related, path).not.toContain(path);
      for (const to of related) expect(!!sourceForPath(to) || NAV.some((n) => n.href === to) || to in FOLD_TITLES, `${path} -> ${to}`).toBe(true);
    }
  });

  it.each(LANGS)("names every link in the %s edition", (lang) => {
    for (const path of Object.keys(RELATED_PAGES)) {
      const html = renderToStaticMarkup(createElement(RelatedLinks, { path, lang }));
      expect(html.match(/<li>/g)?.length, path).toBe(RELATED_PAGES[path].length);
      expect(html, path).not.toMatch(/>\/[a-z]/);
      if (lang !== "en") expect(html.match(/href="([^"]+)"/g)?.every((h) => h.startsWith(`href="/${lang}/`)), path).toBe(true);
    }
  });
});
