import { editionPath, type Lang } from "./i18n";

/**
 * The link to a page about the government from any edition. A page with no edition of its own opens in English, with
 * `?original=en` so that a saved language does not send the reader back; `english` says to mark it so.
 */
export function governmentLink(path: string, lang: Lang): { href: string; english: boolean } {
  const own = editionPath(path, lang), [page, hash] = path.split("#");
  if (lang === "en" || own) return { href: own ?? path, english: false };
  return { href: `${page}?original=en${hash ? `#${hash}` : ""}`, english: true };
}
