/**
 * Seat polls taken since the October 27, 2026 election, from data/next-election-polls.json: what the Knesset would be if
 * Israel voted today. Kept apart from the campaign's polls (lib/data.ts), which feed the campaign average and never change.
 * No average and no odds: each poll stands by itself. Totals by role follow the government in office, not the campaign blocs.
 */
import data from "@/data/next-election-polls.json";
import { finalResult } from "./final-result";
import { governmentInOffice, seatsOf, type GovSource } from "./government-in-office";
import { byNewest } from "./polls";
import type { Poll, PollsConfig } from "./types";

export type NextSource = GovSource & { lang?: string };
/** `unallocated`: seats the publisher printed for a list it also puts below the threshold, so no list holds them. */
export type NextPoll = Poll & { unallocated?: number; sources?: NextSource[] };
export type Opinion = { id: string; pollster: string; firm: string | null; fieldwork: string; satisfied: number; dissatisfied: number; note: string; source: NextSource };
/** `checkedByHand`: when a person last searched the news for polls; the daily job moves only `updated`. */
export type NextPollsFile = { updated: string; checkedByHand: string; config: PollsConfig; polls: NextPoll[]; opinion: Opinion[] };

export const nextPollsData = data as unknown as NextPollsFile;
/** Newest fieldwork publication first. */
export const nextPolls = [...nextPollsData.polls].sort(byNewest);

/** B'Yachad broke up in the first days of December 2026; an earlier poll of it covers Yesh Atid and Bennett together. */
export const SPLIT = "2026-12-01";
export const beforeSplit = (p: Poll) => p.published < SPLIT && !p.results["yesh-atid"];

export type Group = "coalition" | "support" | "abstained" | "opposition" | "bennett" | "outside";
export type List = { id: string; name: string; group: Group; won: number | null; now: number };

const won = new Map(finalResult.lists.map((l) => [l.id, l.seats]));
const now = (...ids: string[]) => governmentInOffice.factions.filter((f) => ids.includes(f.id)).reduce((n, f) => n + f.seats, 0);
const role = (id: string) => governmentInOffice.factions.find((f) => f.id === id)!.role;
const list = (id: string, name: string, factions: string[] = [id]): List => ({ id, name, group: role(factions[0]), won: won.get(id) ?? null, now: now(...factions) });

/** The lists a poll can report, each with what it won and what its factions hold today, largest first within its role. */
export const LISTS: readonly List[] = [
  list("yashar", "Yashar!"), list("dem", "The Democrats"), list("yb", "Yisrael Beiteinu"), list("utj", "United Torah Judaism"), list("yesh-atid", "Yesh Atid"),
  list("raam", "Ra'am"), list("jl", "Joint List"),
  list("likud", "Likud"), list("otzma", "Otzma Yehudit"), list("shas", "Shas"), list("rz", "Religious Zionism and Zehut", ["rz", "zehut"]),
  { ...list("byachad", "Bennett (B'Yachad)", ["bennett"]), group: "bennett" },
  { id: "res", name: "The Reservists", group: "outside", won: 0, now: 0 },
  { id: "poi", name: "Amcha Yisrael", group: "outside", won: 0, now: 0 },
];

/** Seats by role in a poll. `joint` is B'Yachad before its split, half of it now in the coalition; `spare` is given to no list. */
export function rolesIn(p: NextPoll) {
  const sum = (g: Group) => LISTS.filter((l) => l.group === g).reduce((n, l) => n + (p.results[l.id]?.seats ?? 0), 0);
  const joint = beforeSplit(p) ? p.results.byachad?.seats ?? 0 : 0;
  const parts = { coalition: sum("coalition"), support: sum("support"), abstained: sum("abstained"), joint, bennett: sum("bennett") - joint, opposition: sum("opposition"), outside: sum("outside") };
  return { ...parts, spare: 120 - Object.values(parts).reduce((a, b) => a + b, 0) };
}
/** The coalition parties' seats, or null where the poll cannot separate them. */
export const coalitionIn = (p: NextPoll): number | null => (beforeSplit(p) ? null : rolesIn(p).coalition);

const WORDS = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"];
const count = (n: number) => WORDS[n] ?? String(n);
const list2 = (xs: (string | number)[]) => new Intl.ListFormat("en").format(xs.map(String));
const DAY = 86_400_000;

/** The last fieldwork day as an ISO date ("Dec 7–8, 2026" → "2026-12-08"), or the publication date where it cannot be read. */
export function fieldworkEnd(p: Pick<Poll, "fieldwork" | "published">): string {
  const m = p.fieldwork?.match(/([A-Z][a-z]{2}) (?:\d{1,2}–)?(\d{1,2}), (\d{4})$/);
  const month = m ? ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].indexOf(m[1]) + 1 : 0;
  return m && month ? `${m[3]}-${String(month).padStart(2, "0")}-${m[2].padStart(2, "0")}` : p.published;
}

/** How many polls there are, and how many were taken after the swearing-in. */
export function countFinding(polls: NextPoll[] = nextPolls, sworn: string = governmentInOffice.sworn): string {
  const after = polls.filter((p) => fieldworkEnd(p) >= sworn).length;
  const start = `${count(polls.length)} seat ${polls.length === 1 ? "poll has" : "polls have"} come out since the October 27 election`;
  return `${start}, ${after === 0 ? "and none was taken" : after === polls.length ? "all of them taken" : `${count(after).toLowerCase()} of them taken`} since the government was sworn in on December 10.`;
}

/** The widest disagreement between the two newest polls, if they were published within two weeks of each other. */
export function widestGap(polls: NextPoll[] = nextPolls): { list: List; seats: [number, number]; polls: [NextPoll, NextPoll] } | null {
  const [a, b] = polls;
  if (!a || !b || Math.abs(Date.parse(a.published) - Date.parse(b.published)) > 14 * DAY) return null;
  const gaps = LISTS.filter((l) => a.results[l.id] && b.results[l.id]).map((l) => ({ list: l, seats: [a.results[l.id].seats, b.results[l.id].seats] as [number, number], polls: [a, b] as [NextPoll, NextPoll] }));
  return gaps.sort((x, y) => Math.abs(y.seats[0] - y.seats[1]) - Math.abs(x.seats[0] - x.seats[1]))[0] ?? null;
}

/** What the polls that can be compared say about the coalition's seats. */
export function coalitionFinding(polls: NextPoll[] = nextPolls): string {
  const held = seatsOf("coalition"), got = polls.map(coalitionIn).filter((n): n is number => n !== null);
  if (!got.length) return `The coalition parties hold ${held} seats. No poll yet separates them.`;
  const lead = got.length === 1 ? "The one poll that can be compared puts" : got.length === 2 ? "Both polls that can be compared put" : `All ${got.length} polls that can be compared put`;
  if (got.every((n) => n < held)) return `${lead} the coalition parties below the ${held} seats they hold: ${list2(got)}`;
  if (got.every((n) => n > held)) return `${lead} the coalition parties above the ${held} seats they hold: ${list2(got)}`;
  return `The coalition parties hold ${held} seats. The polls that can be compared give them ${list2(got)}`;
}
export const pollTitle = (p: Poll) => (p.firm ? `${p.pollster} / ${p.firm}` : p.pollster);
