import { editionPath, type Lang } from "./i18n";

/** Pages that exist in every edition but whose write-up of this government is still in English only. */
const ENGLISH_WRITE_UP = ["/government"];

/**
 * The link to a page about the government from any edition. A page with no edition of its own opens in English, with
 * `?original=en` so that a saved language does not send the reader back; `english` says to mark it so.
 */
export function governmentLink(path: string, lang: Lang): { href: string; english: boolean } {
  const [page, hash] = path.split("#"), own = editionPath(path, lang);
  if (lang === "en" || (own && !ENGLISH_WRITE_UP.includes(page))) return { href: own ?? path, english: false };
  return { href: `${page}?original=en${hash ? `#${hash}` : ""}`, english: true };
}
