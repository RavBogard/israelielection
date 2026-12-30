import Link from "next/link";
import { editionPath, type Lang } from "@/lib/i18n";
import { assertionText, referenceText } from "@/lib/i18n/reference";
import { PLATFORM_COPY } from "@/lib/i18n/platform-copy";
import { getGlobalNotices } from "@/lib/political-record/global-notices";
import type { referenceReadModel } from "@/lib/reference/read-model";
import ChangesPage from "../pages/ChangesPage";

/** What the old Changes and evidence page added to the government's own events: reviewed notices, each record's revisions, and the way to the count log. */
export default async function ChangeRecord({ history, lang }: { history: Awaited<ReturnType<typeof referenceReadModel>>["recordHistory"]; lang: Lang }) {
  const t = referenceText(lang);
  return (
    <>
      <ChangesPage lang={lang} notices={await getGlobalNotices(lang)} />
      {history.length > 0 && (
        <details>
          <summary>{t.changes}</summary>
          <ul>
            {history.map((r) => (
              <li key={r.revisionId} id={`revision-${r.revisionId}`}>
                {assertionText(r.status, lang)}: <code>{r.recordId}</code>, <time dateTime={r.observedAt}>{r.observedAt}</time>. {t.revision}: <code>{r.revisionId}</code>
                {r.previousRevisionId && <> (<code>{r.previousRevisionId}</code>)</>}
              </li>
            ))}
          </ul>
        </details>
      )}
      <p><Link href={`${editionPath("/results", lang)}#count-log-h`}>{PLATFORM_COPY[lang].countLog}</Link></p>
    </>
  );
}
