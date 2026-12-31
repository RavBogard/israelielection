import Link from "next/link";
import { editionPath, enPath, type Lang } from "@/lib/i18n";
import { HE_NAV_GROUPS, HE_NAV_UTILITIES } from "@/lib/i18n/chrome";
import { referenceText } from "@/lib/i18n/reference";
import { referenceTitle } from "@/lib/reference/title";
import { ui } from "@/lib/i18n/ui";
import { referenceDocuments, translatedReference } from "@/lib/reference/catalog";
import { FOLD_TITLES } from "@/lib/folds";
import { NAV } from "@/lib/site";
import "@/lib/i18n/overlays";

/** A section's menu name in this edition ("/issues" is "Issues"). */
export function sectionTitle(path: string, lang: Lang): string {
  const part = FOLD_TITLES[path];
  if (part) return lang === "he" ? part.he : ui(lang, part.en);
  if (lang === "he") return [...HE_NAV_GROUPS.flatMap((g) => g.items), ...HE_NAV_UTILITIES].find((n) => enPath(n.href) === path)?.label ?? path;
  return ui(lang, NAV.find((n) => n.href === path)?.label ?? path);
}

/** Links to the reference articles under `prefix` ("/issues/"), or all of them, each with its translation status. */
export default function ReferenceList({ lang, prefix }: { lang: Lang; prefix?: string }) {
  const t = referenceText(lang);
  return (
    <ul>
      {referenceDocuments.filter((d) => !prefix || d.path.startsWith(prefix)).map((d) => {
        const selected = translatedReference(d.path, lang), ready = selected?.state === "ready";
        return (
          <li key={d.id}>
            <Link href={editionPath(d.path, lang)!}>
              {referenceTitle(d, lang)}
            </Link>
            {lang !== "en" && !ready && <>. {selected?.state === "withdrawn" ? t.withdrawn : t.pending}</>}
          </li>
        );
      })}
    </ul>
  );
}
