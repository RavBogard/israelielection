import type { Metadata } from "next";
import governmentJson from "@/data/government-in-office.json";
import { alternates, localizedAlternates } from "./canonical";
import { editionPath, type Lang } from "./i18n";
import { budgetAhead, LEAD_META } from "./builder-lead";
import { israelDate } from "./home-since";
import { resultsNow } from "./results-live";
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
  "/parties": { title: "Israel's political parties in the Knesset today", description: "Every party in the Knesset, by the side it is on now. Open one for its offices and what became of its campaign pledges." },
  "/coalition-builder": { title: "Israel Coalition Builder: can you reach 61 seats?", description: "Start from today's Knesset, add or remove parties, and see whether they reach 61 of 120 seats and which campaign promises they would break." },
  "/widgets": { title: "Widgets on Israel's government for your site", description: "Knesset votes, parties, seats and a deadline countdown that keep themselves up to date. Copy the code to put them on your own page." },
} as const;
/** What a search result says in English where the words people type differ from the page's own title, which the translations are made from. */
const EN_SEARCH: Partial<Record<MetaPath, string>> = { "/government": "Who is in Israel's government? Coalition, cabinet and seats" };
/** The same for the section pages, in English only: the other editions use their own headings. */
export const SECTION_SEARCH = {
  "/results": { title: "Israel election results 2026: seats and votes by party", description: "The official result of Israel's October 27, 2026 election: Knesset seats and votes for every party, turnout, and how close the polls came." },
  "/issues": { title: "Israeli politics: seven big issues and where each party stands", description: "The draft, the courts, the war, the West Bank, a Palestinian state, religion and the cost of living: where Israel's parties stand and what the government agreed." },
  "/how-it-works": { title: "How Israel's government and elections work", description: "How votes become Knesset seats, how a government is formed, how a minority government rules, how Israelis cast their ballots, and who has no vote." },
  "/american-lens": { title: "Israeli politics for Americans: what doesn't translate", description: "What Americans most often get wrong about Israeli politics: what left and right mean, which issues decided the 2026 vote, and what was largely absent from it." },
  "/glossary": { title: "Israeli politics glossary: Knesset terms, parties and names", description: "Israeli political terms, parties and names in plain English, with Hebrew, pronunciation and alternate spellings, each with a dated source." },
} as const satisfies Record<string, { title: string; description: string }>;
export const sectionMeta = (path: keyof typeof SECTION_SEARCH): Metadata => ({ ...SECTION_SEARCH[path], alternates: alternates(path) });
/** What a chat app or a social network prints under the home page's picture. The picture asks the question, so these say what a tap opens. */
export const SENT_HOME = { title: "Israel’s new government, seat by seat", description: "See who holds the Knesset’s 120 seats, how they voted, and what could bring the government down. Every number dated and sourced." };
const OG_LOCALE: Record<Lang, string> = { en: "en_US", he: "he_IL", ar: "ar_AR", fa: "fa_IR", de: "de_DE", fr: "fr_FR", zh: "zh_CN" };
/** How a page with a picture of its own shows in a chat app. */
const sharedAs = (title: string, description: string, url: string, image: string, lang: Lang): Metadata => ({
  openGraph: { type: "website", siteName: chrome[lang].siteName, locale: OG_LOCALE[lang], url, title, description, images: [{ url: image, width: 1200, height: 630, alt: title }] },
  twitter: { card: "summary_large_image", title, description, images: [image] },
});
export type MetaPath = keyof typeof PAGE_META;

/** What a page asks today: the Coalition Builder's question changes while the budget is ahead. */
export const metaOn = (path: MetaPath, today: string): { title: string; description: string } => (path === "/coalition-builder" && budgetAhead(today) ? LEAD_META : PAGE_META[path]);

export function pageMeta(path: MetaPath, lang: Lang = "en", today = israelDate(resultsNow())): Metadata {
  const t = pageText(lang), { title, description } = metaOn(path, today), own = editionPath(path, lang)!;
  return {
    title: lang === "en" && EN_SEARCH[path] ? EN_SEARCH[path] : path === "/" ? { absolute: `${t(title)} | ${chrome[lang].siteName}` } : t(title), description: t(description),
    alternates: lang === "en" ? alternates(path) : localizedAlternates(own),
    ...(path === "/coalition-builder" && sharedAs(t(title), t(description), own, `/api/card/builder?lang=${lang}`, lang)),
    ...(path === "/" && {
      openGraph: { type: "website", siteName: chrome[lang].siteName, locale: OG_LOCALE[lang], url: own, title: t(SENT_HOME.title), description: t(SENT_HOME.description) },
      twitter: { card: "summary_large_image", title: t(SENT_HOME.title), description: t(SENT_HOME.description) },
    }),
  };
}
export function voteMapMeta(lang: Lang): Metadata {
  const { intro } = mapText(lang), title = lang === "en" ? "Israel election map 2026: how every town voted" : `${pageText(lang)("How Israel voted")}: ${mapText(lang).title}`, own = editionPath("/vote-map", lang)!;
  return { title, description: lang === "en" ? governmentMapText(lang).intro : intro, alternates: lang === "en" ? alternates(own) : localizedAlternates(own), ...sharedAs(title, governmentMapText(lang).intro, own, `/api/card/vote-map?lang=${lang}`, lang) };
}
