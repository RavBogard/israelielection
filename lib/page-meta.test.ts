import "./i18n/ar/register";
import "./i18n/de/register";
import "./i18n/fa/register";
import "./i18n/fr/register";
import "./i18n/zh/register";
import { describe, expect, it } from "vitest";
import { governmentInOffice } from "./government-in-office";
import { LANGS } from "./i18n";
import { PAGE_META, pageMeta, type MetaPath } from "./page-meta";

const paths = Object.keys(PAGE_META) as MetaPath[];

describe("page titles and descriptions", () => {
  it("are all different within an edition", () => {
    for (const lang of LANGS) {
      const all = paths.map((p) => { const { title } = pageMeta(p, lang); return typeof title === "string" ? title : (title as { absolute: string }).absolute; });
      expect(new Set(all).size, lang).toBe(all.length);
    }
  });
  it("name the prime minister in office", () => {
    const surname = governmentInOffice.pm.split(" ").at(-1)!;
    for (const p of ["/government", "/government/how-it-could-end"] as const) expect(PAGE_META[p].title + PAGE_META[p].description, p).toContain(surname);
  });
  it("fit in a search result", () => {
    for (const p of paths) expect(PAGE_META[p].title.length, p).toBeLessThanOrEqual(65);
  });
});
