import "@/lib/i18n/overlays";
import type { Metadata } from "next";
import Link from "next/link";
import DeadlineBoard from "@/components/government/DeadlineBoard";
import VoteTest from "@/components/government/VoteTest";
import { voteTestStrings } from "@/components/government/vote-test-strings";
import "@/components/government/government-in-office.css";
import "@/components/government/government-endings.css";
import { FactionKey, RoleBar } from "@/components/gov-graphics";
import { SeatsHeading } from "@/components/gov-graphics/SeatsByRole";
import EmbedFooter from "@/components/EmbedFooter";
import LivingHall from "@/components/hall/LivingHall";
import { endings, watched } from "@/lib/government-endings";
import { governmentInOffice as g } from "@/lib/government-in-office";
import { hallData } from "@/lib/hall/build";
import { hallFrame } from "@/lib/hall/frame";
import { hallLangs } from "@/lib/hall/langs";
import { findMoment, isRetired } from "@/lib/hall/moments";
import { israelDate } from "@/lib/home-since";
import { editionPath, type Lang } from "@/lib/i18n";
import { pageDict, pageText } from "@/lib/i18n/page-text";
import { votesMeta } from "@/lib/knesset";
import { resultsNow } from "@/lib/results-live";
import { aboutVote, widgetItems, widgetVote } from "@/lib/widget-items";
import { embedMetadata, isWidget, ORIGIN, WIDGETS } from "@/lib/widgets";
import EmbedFrame from "./EmbedFrame";
import PartyWidget from "./PartyWidget";
import VoteWidget from "./VoteWidget";
import "./embeds.css";

type Props = { params: Promise<{ widget: string; item: string }> };
export const widgetParams = (lang: Lang) => WIDGETS.flatMap((w) => widgetItems(w.id, lang).map((i) => ({ widget: w.id, item: i.id })));

export async function widgetMetadata({ params }: Props, lang: Lang): Promise<Metadata> {
  const { widget, item } = await params, title = isWidget(widget) ? widgetItems(widget, lang).find((i) => i.id === item)?.title : undefined;
  if (!title) return { robots: { index: false } };
  return embedMetadata(title, `/embed/${widget}/${item}`, lang);
}

/** One small widget for another site's page. An address that no longer names anything still answers with a link, never a 404 inside someone's article. */
export default async function WidgetPage({ params, lang }: Props & { lang: Lang }) {
  const { widget, item } = await params, t = pageText(lang);
  const foot = (path: string, asOf: string) => <EmbedFooter lang={lang} path={path} asOf={asOf} widget={widget} item={item} />;
  if (widget === "moment" && hallLangs.includes(lang)) {
    // A date ahead that has passed keeps its address and opens on today.
    const today = israelDate(resultsNow()), known = item !== "today" && findMoment(hallData(lang, today), item);
    if (known || item === "today" || isRetired(item)) return <EmbedFrame lang={lang} className="ew-hall"><LivingHall lang={lang} {...hallFrame(lang, today, item)} guest={{ start: item, site: ORIGIN }} />{foot(known ? `/seats/${item}` : "/", g.checked)}</EmbedFrame>;
  }
  if (widget === "vote") {
    const vote = widgetVote(item);
    if (vote) return <EmbedFrame lang={lang}><VoteWidget vote={vote} about={aboutVote(vote.id, lang)} lang={lang} />{foot("/parliament", votesMeta.checked)}</EmbedFrame>;
  }
  if (widget === "party") {
    const f = g.factions.find((x) => x.id === item);
    if (f) return <EmbedFrame lang={lang}><PartyWidget faction={f} lang={lang} />{foot(f.partyId ? `/parties/${f.partyId}` : "/parties", g.checked)}</EmbedFrame>;
  }
  if (widget === "countdown" && watched.some((w) => w.id === item)) return <EmbedFrame lang={lang}><DeadlineBoard lang={lang} today={israelDate(resultsNow())} heading={t("Will Israel's government last?")} sources={false} only={item} />{foot("/government/how-it-could-end", endings.checked)}</EmbedFrame>;
  if (widget === "seats" && item === "now") return <EmbedFrame lang={lang}><h1 className="ew-h"><SeatsHeading lang={lang} /></h1><div className="ew-bar"><RoleBar lang={lang} size="l" legend={false} /></div><FactionKey lang={lang} />{foot("/government", g.checked)}</EmbedFrame>;
  if (widget === "count" && item === "budget") return <EmbedFrame lang={lang} className="gio ge"><h1 className="ew-h">{t("Would a budget pass?")}</h1><VoteTest dict={pageDict(lang, voteTestStrings())} lang={lang} only="budget" />{foot("/government/how-it-could-end", endings.checked)}</EmbedFrame>;
  return <EmbedFrame lang={lang}><p className="ew-text">{t("This one is no longer kept up to date.")} <Link href={`${ORIGIN}${editionPath("/", lang)}`} target="_blank" data-out>{t("See the latest at israelvotes.org")}</Link></p></EmbedFrame>;
}
