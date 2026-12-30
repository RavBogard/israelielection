import Link from "next/link";
import { ARCHIVE_EDITION_IDS, archiveEdition } from "@/lib/archive-editions";
import { longDate } from "@/lib/format";
import { editionPath, type Lang } from "@/lib/i18n";
import { referenceText } from "@/lib/i18n/reference";
import { ELECTIONS } from "@/lib/political-record/elections";

/** Every election with a page of its own, newest first. The list sat alone at /elections until 2026-12-30. */
export default function ElectionRecords({ lang }: { lang: Lang }) {
  const t = referenceText(lang);
  const all = [...ELECTIONS, ...ARCHIVE_EDITION_IDS.map(archiveEdition).filter((e) => !!e)].sort((a, b) => b.termNumber - a.termNumber);
  return (
    <section aria-labelledby="elections" data-testid="election-records">
      <h2 id="elections" className="sec-h">{t.elections}</h2>
      <ul>
        {all.map((e) => <li key={e.id}><Link href={editionPath(`/elections/${e.id}`, lang)!}>{t.term} {e.termNumber}</Link>, {longDate(e.electionDay, lang)}</li>)}
      </ul>
    </section>
  );
}
