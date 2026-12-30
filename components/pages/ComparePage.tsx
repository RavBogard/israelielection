import "@/components/article/article.css";
import UnprofiledLists from "../election-readiness/UnprofiledLists";
import { seatContextForRender } from "@/lib/seat-context-server";
import SeatBasis from "@/components/seat-context/SeatBasis";
import Compare, { type CompareParty, type Preset } from "@/components/Compare";
import { matrixRows, matrixText } from "@/components/compare/model";
import Signed from "@/components/compare/Signed";
import PageHead from "@/components/PageHead";
import { blocs, parties } from "@/lib/data";
import type { Lang } from "@/lib/i18n";
import compareText from "@/lib/i18n/compare";
import { pageText } from "@/lib/i18n/page-text";
import { blocText, partyText } from "@/lib/i18n/overlays";
import { lettersOf } from "@/lib/letters";
import { outgoingGovernment } from "@/lib/outgoing-government";
import { compareWords, listsOn, listToday, LIST_SIDES, sideLabel } from "@/lib/compare-house";
import { governmentInOffice } from "@/lib/government-in-office";
import { currentElection } from "@/lib/political-record/elections";


/** The core opposition lists are the four Jewish-majority lists polled into the Knesset. */
const CORE_OPPOSITION = ["yashar", "byachad", "dem", "yb"];



/** The comparison page (/compare, /he/compare). Hebrew reads every data string through lib/i18n/overlays. */
export default async function ComparePage({ lang }: { lang: Lang }) {
  const context = await seatContextForRender();
  const listed=parties.filter(p=>p.coalitionCard!=="hidden"||(context?.pointSeats[p.id]??0)>0),ids=listed.map(p=>p.id),rows=matrixRows(ids);
  const T = compareText[lang];
  // While the government in office comes from this election's Knesset, the lists are grouped by their side in it, not by campaign bloc.
  const sitting = governmentInOffice.electionId === currentElection().id, W = compareWords(lang);
  const he = lang !== "en";
  const pickable: CompareParty[] = listed.map((p) => ({
    id: p.id,
    name: he ? partyText(p, "name", lang) : p.name,
    short: he ? partyText(p, "short", lang) : p.short,
    bloc: sitting ? listToday(p.id).side : p.bloc,
    letters: lettersOf[p.id] ?? null,
    seats: sitting ? listToday(p.id).seats : context ? context.pointSeats[p.id] ?? 0 : null,
    out: sitting ? listToday(p.id).side === "none" : p.coalitionCard === "out",
  }));
  // The column sets a reader is likely to ask about.
  const of = (sides: Parameters<typeof listsOn>[0]) => { const on = listsOn(sides); return ids.filter((id) => on.includes(id)); };
  const seated = of(["coalition", "support", "abstained", "split", "opposition"]);
  const presets: Preset[] = sitting ? [
    { label: W.knesset, ids: seated },
    { label: `${sideLabel("coalition", lang)} + ${sideLabel("support", lang)}`, ids: of(["coalition", "support", "split"]) },
    { label: sideLabel("opposition", lang), ids: of(["opposition"]) },
    { label: T.presets.all, ids },
  ] : [
    { label: T.presets.all, ids },
    { label: T.presets.net, ids: ids.filter((id) => parties.find((p) => p.id === id)!.bloc === "net") },
    { label: T.presets.opp, ids: ids.filter((id) => parties.find((p) => p.id === id)!.bloc === "opp") },
    { label: T.presets.core, ids: CORE_OPPOSITION.filter((id) => ids.includes(id)) },
    { label: T.presets.outgoing, ids: outgoingGovernment.with.filter((id) => ids.includes(id)) },
  ];
  const text = he ? matrixText(rows, lang) : undefined;
  return (
    <div className="wrap article-page">
      <PageHead title={T.title} standfirst={<>{sitting ? W.standfirst : T.standfirst}</>} />
      {sitting && <p className="sg-jump"><a href="#signed">{pageText(lang)("What they promised, and what they signed")}</a></p>}

      {!sitting && <><SeatBasis context={context} lang={lang} share />
      <UnprofiledLists initial={context} knownIds={ids} lang={lang}/></>}
      <Compare
        context={context}
        unavailable={!sitting && !context}
        sitting={sitting ? { seats: W.seats, key: W.key } : undefined}
        parties={pickable}
        blocs={sitting ? LIST_SIDES.map((id) => ({ id, label: sideLabel(id, lang) })) : he ? blocs.map((b) => ({ id: b.id, label: blocText(b, lang) })) : blocs}
        rows={rows}
        presets={presets}
        defaults={sitting ? seated : ids}
        text={text}
      />
      {sitting && <Signed rows={rows} text={text} lang={lang} />}
    </div>
  );
}
