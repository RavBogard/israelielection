import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { editionPath, locale, type Lang } from "@/lib/i18n";
import { referenceText } from "@/lib/i18n/reference";
import { LIFECYCLE } from "@/lib/i18n/election-lifecycle";
import { FORMATION } from "@/lib/i18n/formation-live";
import { readingTitles } from "@/lib/reference/catalog";
import {
  referenceReadModel,
  editionEvidence,
} from "@/lib/reference/read-model";
import CurrentParliament from "../seat-context/CurrentParliament";
import SeatBasis from "../seat-context/SeatBasis";
import { forecastPresentation } from "../live-forecast/LiveForecast";
import SuggestedReading from "./SuggestedReading";
import QualifiedRecords from "./QualifiedRecords";
import PolicyRecords from "./PolicyRecords";
import ReferenceList, { sectionTitle } from "./ReferenceList";
import CampaignArchive from "../CampaignArchive";
import { ARCHIVE } from "@/lib/i18n/campaign-archive";
import { campaignArchived, decidedSeats } from "@/lib/campaign-archive";
import { resultsNow } from "@/lib/results-live";
import { currentElection } from "@/lib/political-record/registry";
import ArchiveEditionView from "./ArchiveEditionView";
import ExportLinks from "../ExportLinks";
import { ARCHIVE_EDITION_IDS, archiveEdition, canonicalEditionId } from "@/lib/archive-editions";
import { PLATFORM_COPY } from "@/lib/i18n/platform-copy";
import "../article/article.css";
import "./reference.css";
const archiveElections = () => ARCHIVE_EDITION_IDS.map((id) => archiveEdition(id)).filter((e): e is NonNullable<typeof e> => !!e);
export const longDay = (iso: string, lang: Lang) => new Intl.DateTimeFormat(locale(lang), { dateStyle: "long", timeZone: "Asia/Jerusalem" }).format(new Date(`${iso}T12:00:00Z`));
export type ReferenceKind =
  | "elections"
  | "edition"
  | "parliament"
  | "reference";
export default async function ReferenceHub({
  kind,
  lang,
  id,
}: {
  kind: ReferenceKind;
  lang: Lang;
  id?: string;
}) {
  const t = referenceText(lang),
    href = (p: string) => editionPath(p, lang)!,
    model = await referenceReadModel(),
    snapshot = model.lifecycle;
  // /elections/2026, /elections/26 and /elections/2022 are public aliases of the canonical id.
  const canonical = kind === "edition" && id ? canonicalEditionId(id) : null;
  if (canonical && canonical !== id) permanentRedirect(href(`/elections/${canonical}`));
  const archive = kind === "edition" && id ? archiveEdition(id) : null;
  const edition =
    kind === "edition" && !archive
      ? editionEvidence(model.elections, id ?? "", snapshot)
      : null;
  if (kind === "edition" && !archive && edition?.state === "unknown") notFound();
  // The edition whose campaign is archived reads the final result, whatever the automatic record has reached.
  const archived = !!edition && edition.election?.id === currentElection().id && campaignArchived(resultsNow());
  const recorded = (edition ? edition.lifecycle : snapshot)?.seatContext ?? null;
  const context = archived ? decidedSeats(recorded, resultsNow()) : recorded;
  // Once the seats are official the edition page is a frozen record: it names the certification, not "Current".
  const frozen = kind === "edition" && !archive && context?.seatStatus === "official";
  const certifiedOn = context?.statutoryPublication?.publishedOn ?? (context?.publishedAt ?? context?.observedAt ?? "").slice(0, 10);
  const title =
    kind === "edition"
      ? archived ? ARCHIVE[lang].title : `${t.elections}: ${t.term} ${archive?.termNumber ?? edition?.election?.termNumber}`
      : kind === "reference" && id ? sectionTitle(id.slice(0, -1), lang) : t[kind];
  return (
    <div
      className="wrap article-page reference-page"
      data-election-workspace={
        kind === "edition" ? (archive?.id ?? edition?.election?.id) : undefined
      }
      data-workspace-locale={kind === "edition" ? lang : undefined}
    >
      <header className="page-head">
        <h1 className="ph-title">{title}</h1>
        <nav aria-label={t.reference}>
          <Link href={href("/elections")}>{t.elections}</Link>
          {", "}
          <Link href={href("/parliament")}>{t.parliament}</Link>
          {", "}
          <Link href={href("/government")}>{FORMATION[lang].title}</Link>
        </nav>
      </header>
      {(kind === "elections" || kind === "edition") && (
        <>
          {archived ? <CampaignArchive lang={lang} /> : <p>{t.editionNote}</p>}
          {kind === "elections" ? (
            <ul>
              {[...model.elections.map((e) => ({ id: e.id, termNumber: e.termNumber, electionDay: e.electionDay })), ...archiveElections()].sort((a, b) => b.termNumber - a.termNumber).map((e) => (
                <li key={e.id}>
                  <Link href={href(`/elections/${e.id}`)}>
                    {t.term} {e.termNumber}
                  </Link>
                  .{" "}
                  {new Intl.DateTimeFormat(locale(lang), {
                    dateStyle: "long",
                    timeZone: "Asia/Jerusalem",
                  }).format(new Date(e.electionDay + "T12:00:00Z"))}
                </li>
              ))}
            </ul>
          ) : archive ? (
            <ArchiveEditionView edition={archive} lang={lang} />
          ) : (
            <>
              <p>
                {t.electionDate}:{" "}
                <time dateTime={edition?.election?.electionDay}>
                  {longDay(edition?.election?.electionDay ?? "", lang)}
                </time>
              </p>
              {frozen ? (
                <p data-testid="edition-frozen" data-seat-revision={context!.revision}>
                  <strong>{PLATFORM_COPY[lang].finalCertified(longDay(certifiedOn, lang))}</strong>
                  {". "}
                  {PLATFORM_COPY[lang].revision}: <code>{context!.revision}</code>
                </p>
              ) : (
                <SeatBasis context={context} lang={lang} />
              )}
              {context && (
                <CurrentParliament
                  initial={context}
                  lang={lang}
                  frozen={frozen}
                  {...forecastPresentation(lang)}
                />
              )}
              {!archived && (
              <p>
                {!frozen && (
                  <>
                    <Link href={href("/results")}>{t.current}</Link>
                    {", "}
                  </>
                )}
                <Link href={href("/forecast")}>{LIFECYCLE[lang].archive}</Link>
              </p>
              )}
              <ExportLinks lang={lang} kinds={["results", "polls", "forecast"]} />
            </>
          )}
        </>
      )}
      {kind === "parliament" && (
        <>
          <p>{t.allocationNote}</p>
          {!model.global.parliament.memberships.length && (
            <p>{t.noMembership}</p>
          )}
          <QualifiedRecords
            global={model.global}
            lang={lang}
            view="parliament"
          />
          {context ? (
            <CurrentParliament
              initial={context}
              heading={t.electionAllocation}
              lang={lang}
              {...forecastPresentation(lang)}
            />
          ) : (
            <SeatBasis context={null} lang={lang} />
          )}
        </>
      )}
      {kind === "reference" && (
        <>
          {id === "/issues/" && (await PolicyRecords({ lang }))}
          <ReferenceList lang={lang} prefix={id} />
        </>
      )}
      <SuggestedReading lang={lang} titles={readingTitles(lang)} />
    </div>
  );
}
