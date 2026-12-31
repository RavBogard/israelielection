import type { Metadata } from "next";
import agreementsJson from "@/data/coalition-agreements.json";
import governmentJson from "@/data/government-in-office.json";
import abroadJson from "@/data/abroad.json";
import billsJson from "@/data/bills.json";
import oppositionJson from "@/data/opposition.json";
import { alternates, localizedAlternates } from "./canonical";
import { editionPath, type Lang } from "./i18n";
import chrome from "./i18n/chrome";
import { pageText } from "./i18n/page-text";
import { mapText } from "./i18n/vote-map";
import { governmentMapText } from "./i18n/vote-map-government";

/**
 * What a search result and a browser tab say for the main pages: the question the page answers, not its name in the
 * menu, since other sites also run coverage called "Israel Votes". The page's own heading stays in its data file.
 * Translations are in lib/i18n/pages/<lang>.json.
 */
export const PAGE_META = {
  "/": { title: "Israel's government explained: who governs, and will it last?", description: "Who governs Israel now, what holds the coalition together, the deadlines it faces and what could end it. Every number dated and sourced." },
  "/government": { title: "Israel's government: Eisenkot's coalition, parties and seats", description: governmentJson.standfirst },
  "/government/how-it-could-end": { title: "Will Israel's government last? The deadlines that matter", description: "The dates that could end Eisenkot's government, what follows if each is missed, and every legal way out of office. Sourced, with no odds." },
  "/government/agreements": { title: "Israel's 2026 coalition agreements explained, promise by promise", description: agreementsJson.standfirst },
  "/opposition": { title: "Israel's opposition: who is outside the government, and why", description: oppositionJson.standfirst },
  "/bills": { title: "Israel's new Knesset: the bills that matter", description: billsJson.standfirst },
  "/abroad": { title: "Israel's new government: what changes if you live abroad", description: abroadJson.standfirst },
  "/parties": { title: "Israel's political parties in the Knesset today", description: "Every party in the Knesset, by the side it is on now. Open one for its offices and what became of its campaign pledges." },
  "/coalition-builder": { title: "Israel Coalition Builder: can you reach 61 seats?", description: "Start from today's Knesset, add or remove parties, and see whether they reach 61 of 120 seats and which campaign promises they would break." },
  "/widgets": { title: "Widgets on Israel's government for your site", description: "Knesset votes, parties, seats and a deadline countdown that keep themselves up to date. Copy the code to put them on your own page." },
} as const;
/** What a chat app or a social network prints under the home page's picture. The picture asks the question, so these say what a tap opens. */
export const SENT_HOME = { title: "Israel’s new government, seat by seat", description: "See who holds the Knesset’s 120 seats, how they voted, and what could bring the government down. Every number dated and sourced." };
const OG_LOCALE: Record<Lang, string> = { en: "en_US", he: "he_IL", ar: "ar_AR", fa: "fa_IR", de: "de_DE", fr: "fr_FR", zh: "zh_CN" };
/** How a page with a picture of its own shows in a chat app. */
const sharedAs = (title: string, description: string, url: string, image: string, lang: Lang): Metadata => ({
  openGraph: { type: "website", siteName: chrome[lang].siteName, locale: OG_LOCALE[lang], url, title, description, images: [{ url: image, width: 1200, height: 630, alt: title }] },
  twitter: { card: "summary_large_image", title, description, images: [image] },
});
export type MetaPath = keyof typeof PAGE_META;

export function pageMeta(path: MetaPath, lang: Lang = "en"): Metadata {
  const t = pageText(lang), { title, description } = PAGE_META[path], own = editionPath(path, lang)!;
  return {
    title: path === "/" ? { absolute: `${t(title)} | ${chrome[lang].siteName}` } : t(title), description: t(description),
    alternates: lang === "en" ? alternates(path) : localizedAlternates(own),
    ...(path === "/coalition-builder" && sharedAs(t(title), t(description), own, `/api/card/builder?lang=${lang}`, lang)),
    ...(path === "/" && {
      openGraph: { type: "website", siteName: chrome[lang].siteName, locale: OG_LOCALE[lang], url: own, title: t(SENT_HOME.title), description: t(SENT_HOME.description) },
      twitter: { card: "summary_large_image", title: t(SENT_HOME.title), description: t(SENT_HOME.description) },
    }),
  };
}
export function voteMapMeta(lang: Lang): Metadata {
  const { intro } = mapText(lang), title = lang === "en" ? "How Israel voted: vote map by town" : `${pageText(lang)("How Israel voted")}: ${mapText(lang).title}`, own = editionPath("/vote-map", lang)!;
  return { title, description: intro, alternates: lang === "en" ? alternates(own) : localizedAlternates(own), ...sharedAs(title, governmentMapText(lang).intro, own, `/api/card/vote-map?lang=${lang}`, lang) };
}
