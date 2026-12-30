/**
 * How the government in office could end: the legal routes, the vote arithmetic and the dates, from
 * data/government-endings.json. It adds to data/government-in-office.json and never repeats it: seats, factions, the
 * agreements' dates and the shared routes are read from there by id or title. Arithmetic and law only, no odds.
 */
import data from "@/data/government-endings.json";
import { MAJORITY } from "./coalition";
import { addDays, lastTuesdayBefore } from "./formation";
import { governmentInOffice, seatsOf, type GovernmentInOffice, type GovSource } from "./government-in-office";

export type Vote = "for" | "against" | "abstain";
export type TestId = "budget" | "dissolve" | "replace";
export type VoteTest = { id: TestId; label: string; rule: "majority-voting" | "61"; ask: string; pass: string; fail: string };
export type Scenario = { id: string; test: TestId; title: string; votes: Record<string, Vote>; text: string };
export type EndRoute = { id: string; exitId?: string; title?: string; need?: string; text?: string; happens: string; after: string; sources: GovSource[] };
export type LaneStep = { ref?: string; date?: string; afterSworn?: number; short: string; basis?: "calculated" | "reported" };
export type PathNodeId = "now" | "law" | "lift" | "open" | "budget" | "on" | "end";
type Endings = {
  path: { title: string; lead: string; nodes: Record<PathNodeId, { title: string; sub: string; /** Where each answer leads, in words: what phones and screen readers get instead of the arrows. */ go?: string }>; anyTitle: string; any: { lead: string; text: string }[]; note: string; sources: GovSource[] };
  checked: string; electionId: string; title: string; standfirst: string;
  /** The dates that could end the government, by id in government-in-office.json, and what follows if each is missed. */
  watch: { id: string; ifMissed: string }[];
  dissenters: { name: string; faction: string }[];
  tests: VoteTest[]; scenarios: Scenario[]; routes: EndRoute[];
  lanes: { id: string; title: string; steps: LaneStep[] }[]; lanesNote: string; lanesSources: GovSource[];
  deadline: { text: string; sources: GovSource[] };
  steadier: { title: string; text: string; add?: string[]; sources: GovSource[] }[];
  arabLists: { text: string; sources: GovSource[] };
};
export const endings = data as Endings;
export const DISSENTERS = "dissenters";

export type VoteUnit = { id: string; name: string; seats: number };
/** The house as it votes: today's factions, with the coalition members who voted no on the first day set apart. */
export function voteUnits(g: GovernmentInOffice = governmentInOffice): VoteUnit[] {
  const out = (id: string) => endings.dissenters.filter((d) => d.faction === id).length;
  const units = g.factions.map((f) => ({ id: f.id, name: f.name, seats: f.seats - out(f.id) }));
  const at = g.factions.filter((f) => f.role === "coalition").length;
  return [...units.slice(0, at), { id: DISSENTERS, name: "Four coalition dissenters", seats: endings.dissenters.length }, ...units.slice(at)];
}

export type Count = { for: number; against: number; abstain: number; passes: boolean; /** Votes for still missing; 0 when it passes. */ short: number };
export function countVotes(votes: Record<string, Vote>, rule: VoteTest["rule"], units: VoteUnit[] = voteUnits()): Count {
  const sum = (v: Vote) => units.filter((u) => (votes[u.id] ?? "abstain") === v).reduce((n, u) => n + u.seats, 0);
  const yes = sum("for"), no = sum("against");
  const short = Math.max(0, (rule === "61" ? MAJORITY : no + 1) - yes);
  return { for: yes, against: no, abstain: sum("abstain"), passes: short === 0, short };
}

const step = (title: string) => governmentInOffice.dates.find((d) => d.title === title);
/** The last day to pass the budget, the day the Knesset then dissolves, and election day: the last Tuesday within 90 days (Basic Law: The Knesset, 36a). */
export const budgetDeadline = governmentInOffice.dates.find((d) => (d as { id?: string }).id === "budget")!.date;
export const dissolvedOn = addDays(budgetDeadline, 1);
export const budgetElection = lastTuesdayBefore(dissolvedOn, 90);
/** The next regular election: the first Tuesday of Heshvan 5791, because 5790 is a leap year (Basic Law: The Knesset, 9). Checked against the calendar in the test. */
export const REGULAR_ELECTION = "2030-10-29";

const dated = (id: string) => governmentInOffice.dates.find((d) => (d as { id?: string }).id === id)!;
/** The dates the path prints, and whether its first steps are behind us, from the government's own record. */
export const pathDates = { committee: dated("committee").date, law: dated("service-law").date, budget: budgetDeadline, election: budgetElection };
export const lawPassed = dated("service-law").status === "done";

export type PlacedStep = { date: string; short: string; basis: "law" | "agreement" | "reported" | "calculated"; approx: boolean };
export function placedStep(s: LaneStep): PlacedStep {
  if (s.ref) {
    const d = step(s.ref);
    if (!d) throw new Error(`No dated step "${s.ref}" in government-in-office.json`);
    return { date: d.date, short: s.short, basis: d.basis, approx: !!d.approx };
  }
  return { date: s.date ?? addDays(governmentInOffice.sworn, s.afterSworn!), short: s.short, basis: s.basis ?? "calculated", approx: false };
}

/** A route with the words it shares with the government page filled in from there. */
export function fullRoute(r: EndRoute) {
  const e = r.exitId ? governmentInOffice.exits.find((x) => x.id === r.exitId) : undefined;
  if (r.exitId && !e) throw new Error(`No exit "${r.exitId}"`);
  const seen = new Set<string>();
  return { ...r, title: r.title ?? e!.title, need: r.need ?? e!.need, text: r.text ?? e!.text,
    sources: [...(e?.sources ?? []), ...r.sources].filter((s) => !seen.has(s.url) && !!seen.add(s.url)) };
}

/** Coalition seats if the named factions came in. */
export const coalitionWith = (ids: string[]) => seatsOf("coalition") + governmentInOffice.factions.filter((f) => ids.includes(f.id) && f.role !== "coalition").reduce((n, f) => n + f.seats, 0);

/** UTJ's release steps after a missed service law (its agreement, clause 7): 14 days to repair it, then 30 more. */
export const utjFree = addDays(pathDates.law, 14), utjReleased = addDays(pathDates.law, 44);
export const watched = endings.watch.map((w) => ({ ...w, step: dated(w.id) }));
