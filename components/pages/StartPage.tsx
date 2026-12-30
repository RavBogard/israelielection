import SeatBasis from "@/components/seat-context/SeatBasis";
import { lifecycleForRender, seatContextForRender } from "@/lib/seat-context-server";
import GovernmentTour from "@/components/GovernmentTour";
import { RoleBar } from "@/components/gov-graphics";
import SeatBar from "@/components/SeatBar";
import { listName } from "@/components/results/names";
import { parties } from "@/lib/data";
import { partyColor } from "@/lib/party-colors";
import { finalResult, isFinal } from "@/lib/final-result";
import { israelDate } from "@/lib/home-since";
import { TOUR } from "@/lib/i18n/government-tour";
import { locale } from "@/lib/i18n";
import { resultsNow } from "@/lib/results-live";
import { standingGovernment } from "@/lib/standing-home";
import CurrentParliament from "@/components/seat-context/CurrentParliament";
import { forecastPresentation } from "@/components/live-forecast/LiveForecast";
import { Suspense } from "react";
import GuidedJourney from "@/components/GuidedJourney";
import VotingRightsGuide from "@/components/VotingRightsGuide";
import { Positions } from "@/components/article/Article";
import PageHead from "@/components/PageHead";
import { journeys } from "@/lib/journeys";
import { translatedTool } from "@/lib/reference/catalog";
import { journeyText } from "@/lib/i18n/journeys";
import type { Lang } from "@/lib/i18n";
import "@/components/interactives.css";
import "@/components/results.css";
import "@/components/article/article.css";

/** The certified seats as one bar, largest list first; figures and names under it. */
function FinalSeats({ lang }: { lang: Lang }) {
  const t = TOUR[lang], byId = new Map(parties.map((p) => [p.id, p]));
  const rows = finalResult.lists.filter((l) => l.seats > 0).sort((a, b) => b.seats - a.seats)
    .map((l) => ({ ...l, name: listName({ id: l.id, name: byId.get(l.id)?.name ?? l.id }, lang).text, color: partyColor(l.id), n: l.seats.toLocaleString(locale(lang)) }));
  return (
    <div>
      <p className="js-h">{t.final}</p>
      <SeatBar size="l" label={rows.map((r) => `${r.name}: ${r.n}`).join("; ")} segments={rows.map((r) => ({ key: r.id, seats: r.seats, color: r.color, title: r.name }))} />
      <p className="js-lists">{rows.map((r) => <span key={r.id}><i style={{ background: r.color }} aria-hidden="true" />{r.name} <b>{r.n}</b></span>)}</p>
    </div>
  );
}

/**
 * Start here. While the hand-checked government is in office the page is a five-figure tour of it, with the short
 * paths through the electoral system below; otherwise those paths are the page, as in a campaign.
 */
export default async function StartPage({ lang = "en" }: { lang?: Lang }) {
  const context = await seatContextForRender(),
    t = journeyText(lang),
    edition = translatedTool("tools:journeys", lang, journeys);
  const now = resultsNow(), today = israelDate(now);
  // `checked` marks the hand-checked record, the only one the tour's figures can draw.
  const governing = !!standingGovernment(await lifecycleForRender(), now)?.checked;
  const seats = isFinal(today) ? (
    <FinalSeats lang={lang} />
  ) : context ? (
    <CurrentParliament
      initial={context}
      lang={lang}
      compact
      {...forecastPresentation(lang)}
    />
  ) : (
    <SeatBasis context={null} lang={lang} />
  );
  const figures = {
    voters: <VotingRightsGuide lang={lang} />,
    seats,
    parties: seats,
    govern: governing ? <RoleBar lang={lang} /> : seats,
    compare: (
      <div className="sindex">
        <Positions issue="courts" lang={lang} />
      </div>
    ),
  };
  const paths = (
    <Suspense fallback={<p>{t.loading}</p>}>
      <GuidedJourney
        figures={figures}
        lang={lang}
        copy={edition.data}
        contentLang={edition.contentLang}
        copyState={edition.state}
        governing={governing}
      />
    </Suspense>
  );
  return (
    <div className="wrap ix">
      {!governing && <SeatBasis context={context} lang={lang} />}
      <PageHead title={t.title} standfirst={governing ? TOUR[lang].intro : t.intro} />
      {governing ? (
        <>
          <GovernmentTour lang={lang} today={today} />
          <section className="start-basics" aria-labelledby="basics">
            <h2 id="basics">{TOUR[lang].basics}</h2>
            <p>{TOUR[lang].basicsT}</p>
            {paths}
          </section>
        </>
      ) : paths}
    </div>
  );
}
