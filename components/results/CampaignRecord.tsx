import BallotDirectory from "@/components/BallotDirectory";
import Link from "next/link";
import Fold from "@/components/Fold";
import ForecastScorecard from "@/components/forecast/ForecastScorecard";
import { ListSharesProvider } from "@/components/list-status/ListSharesProvider";
import PollsterAccuracy from "@/components/polls/PollsterAccuracy";
import { blocName } from "@/components/polls/names";
import { ballotLists } from "@/lib/ballot";
import { ballotLabels } from "@/lib/ballot-locale";
import { decidedSeats } from "@/lib/campaign-archive";
import { allPolls, averagePoll, blocs, parties, pollsData } from "@/lib/data";
import { editionPath, type Lang } from "@/lib/i18n";
import { pageText } from "@/lib/i18n/page-text";
import { ARCHIVE } from "@/lib/i18n/campaign-archive";
import { fill } from "@/lib/i18n/post-count";
import { POST_RECORDS } from "@/lib/i18n/post-records";
import { partyDirectoryText } from "@/lib/i18n/party-directory";
import { listSharesForRender } from "@/lib/list-shares-server";
import { blocTotals, seatFigure } from "@/lib/polls";
import { countBlocTotals, pollsterAccuracy } from "@/lib/post-records";
import { resultsNow } from "@/lib/results-live";
import { seatContextForRender } from "@/lib/seat-context-server";
import "@/components/polls/polls-now.css";
import "@/components/pages/forecast-page.css";

/** What the campaign left behind, under the final result: how close the polls came, how our forecast did, and every list that ran. */
export default async function CampaignRecord({ lang }: { lang: Lang }) {
  const context = decidedSeats(await seatContextForRender(), resultsNow());
  if (!context) return null;
  const R = POST_RECORDS[lang], title = Object.fromEntries(ARCHIVE[lang].entries.map((e) => [e.id, e.title]));
  const label = { net: blocName(blocs.find((b) => b.id === "net")!, lang), opp: blocName(blocs.find((b) => b.id === "opp")!, lang) };
  const seats = countBlocTotals(context, parties), avg = blocTotals(averagePoll, parties);
  const accuracy = pollsterAccuracy(allPolls, parties, context, pollsData.config);
  return (
    <>
      <section id="polls" className="ix pl" aria-labelledby="polls-h">
        <h2 id="polls-h" className="sec-h">{title.polls}</h2>
        <p className="note">{fill(R.pollsStandfirstOfficial, { bn: label.net, bo: label.opp, n: seats.net, o: seats.opp, an: seatFigure(avg.net, lang), ao: seatFigure(avg.opp, lang) })}</p>
        <p className="note"><Link href={editionPath("/polls-now", lang)!}>{pageText(lang)("If Israel voted today")}</Link></p>
        {accuracy && <PollsterAccuracy rows={accuracy} labels={label} official lang={lang} />}
      </section>
      <div id="forecast" className="forecast-page"><ForecastScorecard context={context} lang={lang} brief /></div>
      <Fold id="ballot" title={fill(R.ballotTitle, { n: ballotLists.length })} note={partyDirectoryText(lang).rosterIntro}>
        <ListSharesProvider shares={await listSharesForRender()}><BallotDirectory decided={context} lang={lang} labels={ballotLabels(lang)} /></ListSharesProvider>
      </Fold>
    </>
  );
}
