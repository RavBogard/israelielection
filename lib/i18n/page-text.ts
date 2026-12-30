/**
 * The words of the pages about the government in office, in the six translated editions: lib/i18n/pages/<lang>.json maps
 * each English string, in a component or a data file, to its translation. A string that changes in English loses its
 * translation: readers see the English, and lib/i18n/page-text.test.ts fails and names what to translate.
 * Server only. A client component gets its strings as a prop from `pageDict`.
 */
import type { Lang, ToolLang } from "./index";
import { fillText, type PageDict, type PageText } from "./page-text-client";
import ar from "./pages/ar.json";
import de from "./pages/de.json";
import fa from "./pages/fa.json";
import fr from "./pages/fr.json";
import he from "./pages/he.json";
import zh from "./pages/zh.json";

export const PAGES: Record<ToolLang, PageDict> = { he, ar, fa, de, fr, zh };
/** Strings asked for without a translation since the process started; the test reads it. */
export const untranslated = new Set<string>();

export const pageText = (lang: Lang): PageText => (english, ...values) => {
  if (lang === "en") return fillText(english, values);
  const text = PAGES[lang][english];
  if (text === undefined) untranslated.add(english);
  return fillText(text ?? english, values);
};
export function pageDict(lang: Lang, strings: Iterable<string>): PageDict {
  if (lang === "en") return {};
  const t = pageText(lang);
  return Object.fromEntries([...strings].map((s) => [s, t(s)]));
}
/** A source's name where it describes a document; null for an outlet, whose name stays as published. */
export const sourceName = (name: string, lang: Lang): string | null => (lang === "en" ? name : PAGES[lang][name] ?? null);
