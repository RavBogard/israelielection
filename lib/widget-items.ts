/** What each widget can show, by the last part of its address, in one edition's words. Server only. */
import { factionName } from "@/components/gov-graphics/names";
import { mediumDate } from "./format";
import { watched } from "./government-endings";
import { governmentInOffice as g } from "./government-in-office";
import { hallData } from "./hall/build";
import { hallLangs } from "./hall/langs";
import { israelDate } from "./home-since";
import type { Lang } from "./i18n";
import { GOV_GRAPHICS } from "./i18n/gov-graphics";
import { KNESSET_TEXT } from "./i18n/knesset";
import { pageText } from "./i18n/page-text";
import { votes, type PlenumVote } from "./knesset";
import { resultsNow } from "./results-live";
import { WIDGETS, type WidgetId } from "./widgets";

export type Item = { id: string; label: string; title: string };

/** The recorded votes of this Knesset that have a plain title and drew more than a handful of members, newest first. A vote's id is the Knesset's own. */
export const widgetVotes = (): PlenumVote[] => votes.filter((v) => KNESSET_TEXT.en.votes[v.id] && v.for.length + v.against.length >= 30).sort((a, b) => b.at.localeCompare(a.at));
export const widgetVote = (item: string) => (item === "latest" ? widgetVotes()[0] : votes.find((v) => String(v.id) === item));
/** What the vote did, in the words of the home page's 120 seats, in the languages those are ready in. */
export const aboutVote = (id: number, lang: Lang) => (hallLangs.includes(lang) ? hallData(lang, israelDate(resultsNow())).stops.find((s) => s.id === `v${id}`)?.s : undefined);

export function widgetItems(id: WidgetId, lang: Lang): Item[] {
  const t = pageText(lang), title = t(WIDGETS.find((w) => w.id === id)!.title);
  if (id === "vote") {
    const name = (v: PlenumVote) => KNESSET_TEXT[lang].votes[v.id] ?? v.title;
    return [{ id: "latest", label: t("Always the newest vote"), title }, ...widgetVotes().map((v) => ({ id: String(v.id), label: `${mediumDate(v.at.slice(0, 10), lang)}: ${name(v)}`, title: name(v) }))];
  }
  if (id === "party") return g.factions.map((f) => { const name = factionName(f.id, lang); return { id: f.id, label: name, title: name }; });
  if (id === "countdown") return [...watched].reverse().map(({ id, step }) => ({ id, label: `${GOV_GRAPHICS[lang].dates.titles[id] ?? step.title}, ${mediumDate(step.date, lang)}`, title: GOV_GRAPHICS[lang].dates.titles[id] ?? step.title }));
  return [{ id: id === "seats" ? "now" : "budget", label: title, title }];
}
