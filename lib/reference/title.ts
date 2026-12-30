import type { Lang } from "@/lib/i18n";
import { pageText } from "@/lib/i18n/page-text";
import { translatedReference } from "./catalog";
import type { SourceDocument } from "./translations";

/** A reference page's title in this edition. A page still waiting for its translation has its title translated ahead of the text. */
export function referenceTitle(source: SourceDocument, lang: Lang): string {
  const edition = translatedReference(source.path, lang);
  return edition?.state === "ready" ? edition.translation.blocks[0].text : pageText(lang)(source.title);
}
