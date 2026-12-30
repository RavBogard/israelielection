import { describe, expect, it } from "vitest";
import sitemap from "./sitemap";
import { ELECTIONS } from "@/lib/political-record/elections";
import { ARCHIVE_EDITION_IDS } from "@/lib/archive-editions";
import { LANGS, editionPath } from "@/lib/i18n";
import { referenceDocuments, translatedReference } from "@/lib/reference/catalog";

describe("sitemap editions", () => {
  it("lists every edition id in every language", () => {
    const urls = new Set(sitemap().map((e) => e.url));
    for (const id of [...ELECTIONS.map((e) => e.id), ...ARCHIVE_EDITION_IDS])
      for (const lang of LANGS) {
        const path = editionPath(`/elections/${id}`, lang);
        expect(urls.has(`https://www.israelvotes.org${path}`), `${lang} ${id}`).toBe(true);
      }
  });
  it("lists an article only in the languages whose translation is ready", () => {
    const entries = sitemap(), urls = new Set(entries.map((e) => e.url));
    expect(entries.length).toBe(urls.size);
    for (const { path } of referenceDocuments)
      for (const lang of LANGS)
        expect(urls.has(`https://www.israelvotes.org${editionPath(path, lang)}`), `${lang} ${path}`).toBe(lang === "en" || translatedReference(path, lang)?.state === "ready");
  });
});
