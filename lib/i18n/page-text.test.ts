import { writeFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import "./ar/register";
import "./de/register";
import "./fa/register";
import "./fr/register";
import "./zh/register";
import MemberPage from "@/components/pages/MemberPage";
import ThisWeekPage, { thisWeekStrings } from "@/components/pages/ThisWeekPage";
import { members } from "@/lib/knesset";
import { COMMITTEES, HOUSE_WORDS, MINISTRIES, OFFICE_WORDS, SEAT_WORDS } from "./knesset-posts";
import { communityStrings, partnerTownStrings } from "@/components/communities/block-strings";
import CommunityGovernment from "@/components/communities/CommunityGovernment";
import PartnerVoters from "@/components/communities/PartnerVoters";
import { COMMUNITY_TOWNS } from "@/lib/communities-2026";
import { referenceDocuments } from "@/lib/reference/catalog";
import { pollSentences } from "@/lib/next-polls-text";
import { may9Dict } from "@/components/pages/May9Page";
import { CARD_WORDS, may9Strings, PAGE_WORDS } from "@/components/may-9/words";
import { nowStrings } from "@/components/coalition/now-strings";
import { IssueAgreements } from "@/components/government/Agreements";
import GovernmentEndings from "@/components/government/GovernmentEndings";
import GovernmentInOffice from "@/components/government/GovernmentInOffice";
import TurningPoints from "@/components/history/TurningPoints";
import Signed from "@/components/compare/Signed";
import { matrixRows, matrixText } from "@/components/compare/model";
import BallotLead from "@/components/article/BallotLead";
import WhatIf from "@/components/article/WhatIf";
import Abroad from "@/components/abroad/Abroad";
import WhatChanged from "@/components/WhatChanged";
import { deadlineCalendar } from "@/lib/deadline-calendar";
import Opposition from "@/components/opposition/Opposition";
import PartiesNow from "@/components/parties/PartiesNow";
import CallPage from "@/components/pages/CallPage";
import { callStrings } from "@/components/call/words";
import GoOn from "@/components/GoOn";
import PartyNow from "@/components/profile/PartyNow";
import { bigVotes } from "@/lib/vote-day";
import WidgetsPage from "@/components/pages/WidgetsPage";
import { EMBED_WORDS } from "@/components/embeds/words";
import { LEAD_META } from "@/lib/builder-lead";
import { PAGE_META } from "@/lib/page-meta";
import Voters from "@/components/voters/Voters";
import { ISSUES } from "@/lib/articles";
import { SIGNED } from "@/lib/coalition-agreements";
import agreementsJson from "@/data/coalition-agreements.json";
import endingsJson from "@/data/government-endings.json";
import governmentJson from "@/data/government-in-office.json";
import may9Json from "@/data/may-9-game.json";
import oppositionJson from "@/data/opposition.json";
import rolesJson from "@/data/party-roles.json";
import recentJson from "@/data/timeline-26.json";
import votersJson from "@/data/voters-2026.json";
import { hallData } from "@/lib/hall/build";
import { partyNow, partyRoles } from "@/lib/party-now";
import { TOOL_LANGS, type Lang } from "./index";
import { recentIn } from "./recent-timeline";
import { PAGES, pageDict, pageText, sourceName, untranslated } from "./page-text";

/** Words that a page picks by date or outcome, so one rendering does not show them all; and those of pages too heavy to render here. */
const BY_STATE = [
  "Done", "Missed", "Deadline missed", "Ahead", "Date passed, not yet checked", "Kept", "Partly kept", "Dropped", "Did not happen", "Not settled",
  "seats now, in separate factions", "seat now", "seats now", "About {0}", "After {0}", "From {0}", "undated",
  "Automatic record of the count and the talks", "{0}: votes, offices and committees", "{0} of {1}: government and Knesset offices, committee seats, and every recorded vote since the government took office.",
  ...[MINISTRIES, COMMITTEES, OFFICE_WORDS, HOUSE_WORDS, SEAT_WORDS].flatMap((x) => Object.values(x)),
  "The parties", "Israel Democracy Institute party guide", "B'Yachad website", "Amit Segal", "Kan News",
  "A separate process collects this from official sources, and it can lag behind the page above. Where the two differ, the dated record above is the newer one.",
  "Every party in the Knesset, by the side it is on now. Open one for its offices and what became of its campaign pledges.",
  "Elections, prime ministers and turning points since 1977, and day by day since the 2026 vote.", "Since 1977",
];
/** Sources named by their publication, which stays as published. Every other source name describes a document and is translated. */
const OUTLETS = new Set(["Times of Israel", "Jerusalem Post", "Jerusalem Post, via Yahoo News", "Israel National News", "JTA", "Israel.com", "Ynet", "Yeshiva World News", "VINnews", "Israel Hayom", "JNS", "Davar", "International Business Times UK", "N12", "JDN", "Kikar HaShabbat", "Mivzak Live", "Kipa", "i24NEWS", "Walla", "Netunim", "Matzav", "Haaretz", "elections26.app (unofficial)", "Middle East Council on Global Affairs"]);

const now = Date.parse("2026-12-30T12:00:00Z");
const signedRows = matrixRows(Object.keys(SIGNED));
function render(lang: Lang) {
  const html = [
    createElement(GovernmentInOffice, { now, lang }), createElement(GovernmentEndings, { now, lang }), 
    createElement(Opposition, { lang }), createElement(Abroad, { lang }), createElement(WhatIf, { lang }), createElement(BallotLead, { lang }), createElement(WhatChanged, { lang, today: "2026-12-30" }), deadlineCalendar(lang), createElement(TurningPoints, { lang }), createElement(PartiesNow, { lang }), createElement(Voters, { lang }),
    createElement(ThisWeekPage, { lang, now }), ...members.map((member) => createElement(MemberPage, { member, lang })), createElement(WidgetsPage, { lang }), createElement(GoOn, { lang }), createElement(PartnerVoters, { lang }), ...Object.keys(COMMUNITY_TOWNS).map((slug) => createElement(CommunityGovernment, { slug, lang })),
    createElement(Signed, { rows: signedRows, text: matrixText(signedRows, lang), lang }),
    ...ISSUES.map((issue) => createElement(IssueAgreements, { issue, lang })),
    ...Object.keys(partyRoles.parties).map((id) => createElement(PartyNow, { now: partyNow(id)!, name: id, lang })),
  ].map((e) => renderToStaticMarkup(e));
  if (lang === "he") {
    ["draft-law", "budget"].forEach((vote) => renderToStaticMarkup(createElement(CallPage, { vote, lang })));
    pageDict(lang, [...callStrings(), "Call the vote before it happens", "See how close your call was", "Make your call, then send it to a friend. They see yours only after making their own."]);
  }
  recentIn(lang);
  hallData(lang, "2026-12-30");
  pageDict(lang, Object.values(LEAD_META));
  pageDict(lang, [...bigVotes.flatMap((c) => [c.title, c.passed, c.failed]), "The Knesset is due to vote today", "Passing takes more votes for than against. No votes are on the record yet.", "How the vote went", "See it in the 120 seats", ...nowStrings(), ...may9Strings(), ...EMBED_WORDS, ...Object.values(PAGE_WORDS), ...Object.values(CARD_WORDS), ...BY_STATE, ...pollSentences, ...referenceDocuments.map((d) => d.title), ...Object.values(PAGE_META).flatMap((m) => [m.title, m.description]), ...thisWeekStrings(), ...partnerTownStrings(), ...Object.keys(COMMUNITY_TOWNS).flatMap(communityStrings)]);
  Object.values(partyRoles.parties).forEach((p) => pageText(lang)(p.status));
  return html;
}
/** Every { name, url } in the data files. */
function sources(node: unknown, out = new Set<string>()): Set<string> {
  if (Array.isArray(node)) node.forEach((x) => sources(x, out));
  else if (node && typeof node === "object") {
    const o = node as Record<string, unknown>;
    if (typeof o.url === "string") [o.name, o.outlet, o.title].forEach((s) => typeof s === "string" && !("parties" in o) && out.add(s));
    Object.values(o).forEach((x) => sources(x, out));
  }
  return out;
}
const DATA = [agreementsJson, endingsJson, governmentJson, may9Json, oppositionJson, rolesJson, recentJson, votersJson];
const holes = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort();

describe("the pages about the government in office, in six languages", () => {
  it("every string has a translation in every language", () => {
    untranslated.clear();
    for (const lang of TOOL_LANGS) render(lang);
    const names = [...sources(DATA)].filter((s) => !OUTLETS.has(s) && TOOL_LANGS.some((l) => sourceName(s, l) === null));
    const missing = [...untranslated, ...names];
    if (process.env.PAGE_TEXT_OUT) writeFileSync(process.env.PAGE_TEXT_OUT, JSON.stringify([...new Set(missing)], null, 1));
    // Changed English needs a new translation: add it to lib/i18n/pages/<lang>.json under the new English text.
    expect(missing).toEqual([]);
  }, 60_000);
  it("hands the game a dictionary without outlets, whose names stay as published", () => {
    const dict = may9Dict("de");
    expect(dict["UTJ agreement (Hebrew)"]).toBe("UTJ-Vertrag (Hebräisch)");
    expect(dict["Times of Israel"]).toBeUndefined();
  });
  it.each(Object.keys(PAGES) as (keyof typeof PAGES)[])("keeps every filled-in value in %s", (lang) => {
    const wrong = Object.entries(PAGES[lang]).filter(([en, own]) => String(holes(en)) !== String(holes(own)));
    expect(wrong).toEqual([]);
  });
});
