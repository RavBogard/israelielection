/** What each widget can show, by the last part of its address, in one edition's words. Server only. */
import { deadlineTitle } from "@/components/embeds/deadline-title";
import { factionName } from "@/components/gov-graphics/names";
import billsJson from "@/data/bills.json";
import { mediumDate } from "./format";
import { watched } from "./government-endings";
import { governmentInOffice as g } from "./government-in-office";
import { hallData } from "./hall/build";
import { hallLangs } from "./hall/langs";
import { momentSlug, moments, momentWords } from "./hall/moments";
import { israelDate } from "./home-since";
import { editionPath, type Lang } from "./i18n";
import { KNESSET_TEXT } from "./i18n/knesset";
import { pageText } from "./i18n/page-text";
import { votes, type PlenumVote } from "./knesset";
import { resultsNow } from "./results-live";
import { WIDGETS, type WidgetId } from "./widgets";

export type Item = { id: string; label: string; title: string; /** The same facts as a picture, for email, and the page it opens. */ picture?: { src: string; page: string } };
/** The languages whose words the pictures of the 120 seats can draw (lib/hall/picture.tsx). */
const DRAWN: readonly Lang[] = ["en", "he", "de", "fr"];
const picture = (slug: string, lang: Lang) => (DRAWN.includes(lang) ? { src: `/api/card/seats/${lang}/${slug}`, page: editionPath(`/seats/${slug}`, lang)! } : undefined);

/** The recorded votes of this Knesset that have a plain title and drew more than a handful of members, newest first. A vote's id is the Knesset's own. */
export const widgetVotes = (): PlenumVote[] => votes.filter((v) => KNESSET_TEXT.en.votes[v.id] && v.for.length + v.against.length >= 30).sort((a, b) => b.at.localeCompare(a.at));
export const widgetVote = (item: string) => (item === "latest" ? widgetVotes()[0] : votes.find((v) => String(v.id) === item));
/** What the vote was about: the bill in plain words (data/bills.json), or for the vote that put the government in office what the home page's 120 seats call it, in the languages those are ready in. */
export const aboutVote = (id: number, lang: Lang) => {
  const bill = (billsJson.bills as unknown as { what: string; votes?: Record<string, { vote?: number }> }[]).find((b) => Object.values(b.votes ?? {}).some((v) => v.vote === id));
  if (bill) return pageText(lang)(bill.what);
  if (!hallLangs.includes(lang) || votes.find((v) => v.id === id)?.kind !== "confidence") return undefined;
  const title = hallData(lang, israelDate(resultsNow())).stops.find((s) => s.id === `v${id}`)?.t;
  return title && title + (lang === "zh" ? "。" : ".");
};

export function widgetItems(id: WidgetId, lang: Lang): Item[] {
  const t = pageText(lang), title = t(WIDGETS.find((w) => w.id === id)!.title);
  if (id === "moment") {
    if (!hallLangs.includes(lang)) return [];
    // Today, what is ahead, the issues, then the past from the newest back.
    const data = hallData(lang, israelDate(resultsNow())), rank = { now: 1, maybe: 0, past: 2 };
    const all = moments(data).map((m, i) => ({ m, i, r: m.issue ? 1 : rank[m.stop.era] })).sort((a, b) => a.r - b.r || (a.r === 2 ? b.i - a.i : a.i - b.i));
    return [{ id: "today", label: data.words.today, title }, ...all.map(({ m }) => {
      const { when, title } = momentWords(data, m), fork = m.stop.forks?.[m.branch]?.label, slug = momentSlug(m)!;
      return { id: slug, label: `${when}: ${title}${fork ? ` (${fork})` : ""}`, title, picture: picture(slug, lang) };
    })];
  }
  if (id === "vote") {
    const seats = new Map(hallLangs.includes(lang) ? moments(hallData(lang, israelDate(resultsNow()))).filter((m) => m.stop.kind === "vote").map((m) => [m.stop.id, momentSlug(m)!]) : []);
    const name = (v: PlenumVote) => KNESSET_TEXT[lang].votes[v.id] ?? v.title;
    return [{ id: "latest", label: t("Always the newest vote"), title }, ...widgetVotes().map((v) => ({ id: String(v.id), label: `${mediumDate(v.at.slice(0, 10), lang)}: ${name(v)}`, title: name(v), picture: seats.has(`v${v.id}`) ? picture(seats.get(`v${v.id}`)!, lang) : undefined }))];
  }
  if (id === "party") return g.factions.map((f) => { const name = factionName(f.id, lang); return { id: f.id, label: name, title: name }; });
  if (id === "countdown") return [...watched].reverse().map(({ id, step }) => ({ id, label: `${deadlineTitle(id, step.title, lang)}, ${mediumDate(step.date, lang)}`, title: deadlineTitle(id, step.title, lang) }));
  return [{ id: id === "seats" ? "now" : "budget", label: title, title }];
}
