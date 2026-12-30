import OutgoingGovernmentSection from "../OutgoingGovernment";
import SeatBasis from "../seat-context/SeatBasis";
import { connection } from "next/server";
import PageHead from "../PageHead";
import GovernmentLive from "../government/GovernmentLive";
import { lifecycleForRender } from "@/lib/seat-context-server";
import { FORMATION } from "@/lib/i18n/formation-live";
import { forecastPresentation } from "../live-forecast/LiveForecast";
import type { Lang } from "@/lib/i18n";
import { referenceReadModel } from "@/lib/reference/read-model";
import QualifiedRecords from "../reference/QualifiedRecords";
import GovernmentInOffice from "../government/GovernmentInOffice";
import { governmentInOffice } from "@/lib/government-in-office";
import { currentElection } from "@/lib/political-record/elections";
import { resultsNow } from "@/lib/results-live";
import ChangeRecord from "../government/ChangeRecord";
import { pageText } from "@/lib/i18n/page-text";
import NextSteps from "../government/NextSteps";
import { ELECTION_NIGHT } from "@/lib/i18n/election-night";
import "../article/article.css";
export default async function GovernmentPage({ lang }: { lang: Lang }) {
  await connection();
  const snapshot = await lifecycleForRender();
  const model = await referenceReadModel();
  const t = FORMATION[lang];
  // A hand-checked record of the sworn-in government retires the "what happens next" steps in every edition.
  const p = pageText(lang);
  const inOffice = governmentInOffice.electionId === currentElection().id;
  const automatic = (
    <>
      <QualifiedRecords global={model.global} lang={lang} view="government" />
      {!snapshot && <SeatBasis context={null} lang={lang} />}
      {snapshot && (
        <GovernmentLive
          initial={snapshot}
          lang={lang}
          hideSeats={inOffice}
          hideHistory={inOffice}
          {...forecastPresentation(lang)}
        />
      )}
      {await ChangeRecord({ history: model.recordHistory, lang })}
    </>
  );
  return (
    <div className="wrap article-page gov">
      <PageHead title={inOffice ? p(governmentInOffice.title) : t.title} standfirst={inOffice ? p(governmentInOffice.standfirst) : t.intro} />
      {inOffice && <GovernmentInOffice now={resultsNow()} lang={lang} />}
      {!inOffice && snapshot && <NextSteps snapshot={snapshot} lang={lang} reliable={snapshot.politics.status !== "source_unavailable"} />}
      {!inOffice && <ul className="gl-next-fallback">{ELECTION_NIGHT[lang].formation.slice(3).map((line) => <li key={line}>{line}</li>)}</ul>}
      {inOffice ? (
        <details>
          <summary>{p("Automatic record of the count and the talks")}</summary>
          <p className="gov-context">{p("A separate process collects this from official sources, and it can lag behind the page above. Where the two differ, the dated record above is the newer one.")}</p>
          {automatic}
        </details>
      ) : automatic}
      {lang === "en" && (
        <details>
          <summary>Outgoing government · historical record</summary>
          <OutgoingGovernmentSection ended={inOffice ? governmentInOffice.sworn : undefined} />
        </details>
      )}
    </div>
  );
}
