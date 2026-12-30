import Link from "next/link";
import { ARCHIVE } from "@/lib/i18n/campaign-archive";
import { editionPath, type Lang } from "@/lib/i18n";
import { archivePath, campaignArchived } from "@/lib/campaign-archive";
import { resultsNow } from "@/lib/results-live";

/** The line at the top of a page the archive holds; nothing until the result is final. */
export function ArchiveNote({ lang }: { lang: Lang }) {
  if (!campaignArchived(resultsNow())) return null;
  return <p className="note" style={{ marginBlockStart: 20 }} data-testid="archive-note"><Link href={editionPath(archivePath(), lang)!}>{ARCHIVE[lang].part}</Link></p>;
}

/** The edition page's list of what the campaign left behind. */
export default function CampaignArchive({ lang }: { lang: Lang }) {
  const t = ARCHIVE[lang];
  return (
    <section aria-label={t.title} data-testid="campaign-archive">
      <p>{t.intro}</p>
      <ul>
        {t.entries.map((e) => (
          <li key={e.path}><Link href={editionPath(e.path, lang)!}>{e.title}</Link>. {e.text}</li>
        ))}
      </ul>
    </section>
  );
}
