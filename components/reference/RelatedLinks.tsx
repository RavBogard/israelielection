import Link from "next/link";
import { editionPath, type Lang } from "@/lib/i18n";
import { referenceText } from "@/lib/i18n/reference";
import { sourceForPath, translatedReference } from "@/lib/reference/catalog";
import { RELATED_PAGES } from "@/lib/related-pages";
import { sectionTitle } from "./ReferenceList";
import "./reference.css";

/** The hand-picked pages to read after this one. The list is the same for every reader and nothing is stored. */
export default function RelatedLinks({ path, lang }: { path: string; lang: Lang }) {
  const t = referenceText(lang), paths = RELATED_PAGES[path];
  if (!paths) return null;
  return (
    <nav className="related-links" aria-labelledby="related-h">
      <h2 id="related-h">{t.related}</h2>
      <ul>
        {paths.map((to) => {
          const article = sourceForPath(to), edition = article && translatedReference(to, lang);
          return (
            <li key={to}>
              <Link href={editionPath(to, lang) ?? to}>
                {!article ? sectionTitle(to, lang) : edition?.state === "ready" ? edition.translation.blocks[0].text : <span lang="en" dir="ltr">{article.title}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
