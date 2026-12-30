import Link from "next/link";
import { editionPath, enPath, type Lang } from "@/lib/i18n";
import { HE_NAV_GROUPS, HE_NAV_UTILITIES } from "@/lib/i18n/chrome";
import { referenceText } from "@/lib/i18n/reference";
import { ui } from "@/lib/i18n/ui";
import { referenceDocuments, translatedReference } from "@/lib/reference/catalog";
import { NAV } from "@/lib/site";
import "@/lib/i18n/overlays";

/** A section's menu name in this edition ("/issues" is "Issues"). */
export function sectionTitle(path: string, lang: Lang): string {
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
              {ready ? selected.translation.blocks[0].text : <span lang="en" dir="ltr">{d.title}</span>}
            </Link>
            {lang !== "en" && !ready && <>. {t.sourceTitle}. {selected?.state === "withdrawn" ? t.withdrawn : t.pending}</>}
          </li>
        );
      })}
    </ul>
  );
}
