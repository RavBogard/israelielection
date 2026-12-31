import { readFileSync } from "node:fs";
import path from "node:path";
import type { MetadataRoute } from "next";
import agreementsJson from "@/data/coalition-agreements.json";
import ballotJson from "@/data/ballot-directory.json";
import agendaJson from "@/data/knesset-agenda.json";
import briefingsJson from "@/data/briefings/_index.json";
import comparisonJson from "@/data/comparison-questions.json";
import correctionsJson from "@/data/corrections.json";
import formationJson from "@/data/formation.json";
import glossaryJson from "@/data/glossary.json";
import historyJson from "@/data/party-history.json";
import journeysJson from "@/data/journeys.json";
import partiesJson from "@/data/parties.json";
import partyRolesJson from "@/data/party-roles.json";
import abroadJson from "@/data/abroad.json";
import billsJson from "@/data/bills.json";
import oppositionJson from "@/data/opposition.json";
import recentJson from "@/data/timeline-26.json";
import pollsJson from "@/data/polls.json";
import nextPollsJson from "@/data/next-election-polls.json";
import governmentJson from "@/data/government-in-office.json";
import may9Json from "@/data/may-9-game.json";
import endingsJson from "@/data/government-endings.json";
import forecastJson from "@/data/forecast.json";
import resultsJson from "@/data/results.json";
import votersJson from "@/data/voters-2026.json";
import timelineJson from "@/data/timeline.json";
import { COMMUNITIES, GUIDES, ISSUES } from "@/lib/articles";
import {canonicalNavPath,canonicalNavPaths} from "@/lib/navigation";
import { NAV } from "@/lib/site";
import { languages } from "@/lib/canonical";
import { calls } from "@/lib/calls";
import { weeklies, weeklyOn } from "@/lib/weekly";
import { ELECTIONS } from "@/lib/political-record/elections";
import { members } from "@/lib/knesset";
import { posts } from "@/lib/knesset-posts";
import { memberPath } from "@/lib/knesset-people";
import { ARCHIVE_EDITION_IDS } from "@/lib/archive-editions";

const BASE = "https://www.israelvotes.org";

/** Pages with no dated data source take the build time. */
const BUILT = new Date();

const latest = (...dates: (string | undefined)[]) => dates.filter((d): d is string => !!d).sort().at(-1);
/** The "checked" date in an MDX page's meta block. */
const checked = (file: string) => {
  try { return /\bchecked"?:\s*"(\d{4}-\d{2}-\d{2})"/.exec(readFileSync(path.join(process.cwd(), "content", file), "utf8"))?.[1]; } catch { return undefined; }
};
const briefingDates = (briefingsJson as { date: string }[]).map((b) => b.date).sort();
const issues = Object.fromEntries(ISSUES.map((s) => [`/issues/${s}`, checked(`issues/${s}.mdx`)]));
const communities = Object.fromEntries(COMMUNITIES.map((s) => [`/communities/${s}`, checked(`communities/${s}.mdx`)]));
const guides = Object.fromEntries(GUIDES.map((s) => [`/how-it-works/${s}`, checked(`guides/${s}.mdx`)]));
const polls = pollsJson.updated;
const profiles = latest(partiesJson.updated, polls, partyRolesJson.checked);

/** Each page's date from the data it shows: the polls, the newest briefing, an MDX page's checked date, a data file's checked or updated date. */
const DATED: Record<string, string | undefined> = {
  "/": governmentJson.checked, "/polls": polls, "/polls-now": nextPollsJson.updated, "/forecast": forecastJson.generated, "/parties": profiles, "/coalition-builder": governmentJson.checked,
  "/news": latest(weeklies[0]?.date, briefingDates.at(-1)), "/this-week": agendaJson.checked,
  "/compare": latest(comparisonJson.updated, partiesJson.updated),
  "/ballot": ballotJson.checked, "/party-history": historyJson.checked, "/timeline": latest(timelineJson.checked, recentJson.checked), "/opposition": oppositionJson.checked, "/abroad": abroadJson.checked, "/bills": billsJson.checked, "/glossary": glossaryJson.checked,
  "/start": journeysJson.checked, "/results": resultsJson.updated, "/government": latest(formationJson.checked, governmentJson.checked), "/government/how-it-could-end": endingsJson.checked, "/coalition-builder/get-to-may-9": may9Json.checked, "/government/agreements": agreementsJson.checked,
  "/corrections": latest(...(correctionsJson as { entries: { date: string }[] }).entries.map((e) => e.date)),
  "/results/voters": votersJson.checked,
  "/about": checked("about.mdx"), "/american-lens": checked("american-lens.mdx"),
  "/issues": latest(...Object.values(issues)), "/communities": latest(...Object.values(communities)), "/how-it-works": latest(...Object.values(guides)),
  "/parliament": posts.checked, ...Object.fromEntries(members.map((m) => [memberPath(m), posts.checked])),
  ...issues, ...communities, ...guides,
  ...Object.fromEntries([...briefingDates, ...weeklies.map((w) => w.date)].map((d) => [`/news/${d}`, d])),
  ...Object.fromEntries(partiesJson.parties.map((p) => [`/parties/${p.id}`, profiles])),
};

function lastModified(path: string): Date {
  const d = DATED[path];
  return d ? new Date(`${d}T12:00:00Z`) : BUILT;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const statics = [
    "/",
    ...NAV.map((n) => canonicalNavPath(n.href)),
    "/polls",
    "/parties",
    "/news",
    "/results",
    "/timeline",
    "/glossary",
    "/government/agreements",
    "/vote-map",
    "/american-lens",
    "/how-it-works",
    "/issues",
    "/communities",
    "/coalition-builder",
    "/government/how-it-could-end",
    "/coalition-builder/get-to-may-9",
  ];
  const dynamic = [
    ...weeklies.map((w) => `/news/${w.date}`),
    ...calls.map((c) => `/call/${c.id}`),
    ...briefingDates.map(date=>`/news/${date}`),
    ...partiesJson.parties.map((p) => `/parties/${p.id}`),
    ...members.map(memberPath),
    ...ISSUES.map((s) => `/issues/${s}`),
    ...COMMUNITIES.map((s) => `/communities/${s}`),
    ...GUIDES.map((s) => `/how-it-works/${s}`),
    // Every edition id (the current election and the archive), in every language.
    ...[...ELECTIONS.map((e) => e.id), ...ARCHIVE_EDITION_IDS].map((id) => `/elections/${id}`),
  ];
  const paths = canonicalNavPaths([...statics, ...dynamic]);
  const url = (p: string) => (p === "/" ? BASE : `${BASE}${p}`);
  return paths.flatMap((path) => {
    const modified = lastModified(path);
    // The editions the page itself links to with hreflang, so one still waiting for its translation is left out.
    // A weekly summary and a vote to call are in English only.
    const editions = weeklyOn(path.replace("/news/", "")) || path.startsWith("/call/") ? null : languages(path);
    if (!editions) return [{ url: url(path), lastModified: modified }];
    const alternates = { languages: Object.fromEntries(Object.entries(editions).map(([lang, p]) => [lang, url(p)])) };
    return Object.entries(editions).filter(([lang]) => lang !== "x-default").map(([, p]) => ({ url: url(p), lastModified: modified, alternates }));
  });
}
