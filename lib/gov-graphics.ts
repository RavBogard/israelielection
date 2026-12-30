/**
 * The models behind the government infographics (components/gov-graphics), all read from
 * data/government-in-office.json and data/tension-map.json. Server side; the client pieces take plain props and use
 * lib/gov-days.ts, so the data files stay out of the browser bundle.
 */
import agreements from "@/data/coalition-agreements.json";
import map from "@/data/tension-map.json";
import { governmentInOffice, seatsOf, stepState, type DatedStep, type GovernmentInOffice, type GovSource } from "./government-in-office";
import { addDays } from "./formation";
import { MAJORITY } from "./coalition";
import { daysBetween } from "./gov-days";

export type TensionRow = { id: string; a?: string[]; b?: string[]; via?: string[]; counts?: Record<string, number>; sources: GovSource[]; /** What they signed on this dispute: a clause of data/coalition-agreements.json, in one of its documents. */ clause?: { id: string; doc: "main" | "utj" } };
export const tensionColumns: string[] = map.columns;
export const tensionRows = map.rows as TensionRow[];

/** A dispute's clause: the document, the number of its last reference there without the Hebrew sub-letters, and the published copy as a source. */
export function clauseOf(row: TensionRow): { doc: "main" | "utj"; number: string; source: GovSource } | null {
  if (!row.clause) return null;
  const { id, doc } = row.clause, clause = agreements.clauses.find((c) => c.id === id), file = agreements.docs.find((d) => d.id === doc);
  if (!clause || !file) throw new Error(`coalition-agreements.json has no clause "${id}" or document "${doc}"`);
  const number = clause.refs.filter((r) => r.doc === doc).at(-1)!.n.match(/^\d+/)![0];
  return { doc, number, source: { name: `${file.name} (Hebrew)`, date: "2026-12-09", url: file.url } };
}

export type Mark = { side: "a" | "b" | null; via: boolean; count: number };
export const markOf = (row: TensionRow, id: string): Mark => ({
  side: row.a?.includes(id) ? "a" : row.b?.includes(id) ? "b" : null, via: !!row.via?.includes(id), count: row.counts?.[id] ?? 0,
});

/** What the seats by role add up to: a majority alone, one only with outside support, or neither. */
export function houseState(g: GovernmentInOffice = governmentInOffice): { state: "majority" | "withSupport" | "short"; coalition: number; support: number } {
  const coalition = seatsOf("coalition", g), support = seatsOf("support", g);
  return { state: coalition >= MAJORITY ? "majority" : coalition + support >= MAJORITY ? "withSupport" : "short", coalition, support };
}

/** What the government would hold if one of the factions that voted it in left, largest first. Whole factions only. */
export function partnerLoss(g: GovernmentInOffice = governmentInOffice) {
  const partners = g.factions.filter((f) => f.role === "coalition" || f.role === "support").sort((a, b) => b.seats - a.seats);
  const total = partners.reduce((n, f) => n + f.seats, 0);
  return { total, short: Math.max(0, MAJORITY - total), rows: partners.map((f) => ({ id: f.id, left: total - f.seats, short: Math.max(0, MAJORITY - (total - f.seats)) })) };
}
/** Members of coalition factions who voted against the government on the day it was sworn in. */
export const rebels = Object.values(tensionRows.find((r) => r.counts)?.counts ?? {}).reduce((a, b) => a + b, 0);

const step = (id: string, g: GovernmentInOffice) => {
  const s = g.dates.find((d) => d.id === id);
  if (!s) throw new Error(`government-in-office.json has no date with id "${id}"`);
  return s;
};

/** The published Hebrew agreements behind the budget figure, as read by automated translation. */
const AGREEMENTS: GovSource[] = [
  { name: "Main coalition agreement, clause 12 (Hebrew)", date: "2026-12-09", url: "https://img.mako.co.il/2026/12/09/4_5821331645738787407.pdf" },
  { name: "UTJ agreement, clause 7 (Hebrew)", date: "2026-12-09", url: "https://img.mako.co.il/2026/12/09/tora.pdf" },
];
/** UTJ agreement, clause 7: 14 days to repair a missed service law, then 30 more, after which UTJ need not vote for the budget. */
const UTJ_RELEASE_DAYS = 44;

/** The dates that tie the service law to the budget. The draft bill's last vote may fall 60 days after its first. */
export function budgetLink(g: GovernmentInOffice = governmentInOffice) {
  const law = step("service-law", g), budget = step("budget", g), bill = step("draft-bill", g), committee = step("committee", g), framework = step("framework", g), submit = step("budget-submit", g);
  return {
    sworn: g.sworn, framework: framework.date, committee: committee.date, submit: submit.date, law: law.date, lawPassed: law.status === "done", budget: budget.date, budgetPassed: budget.status === "done", dissolves: addDays(budget.date, 1),
    released: addDays(law.date, UTJ_RELEASE_DAYS),
    billFirst: bill.date, billLast: addDays(bill.date, 60), window: daysBetween(law.date, budget.date),
    sources: [...new Map([...AGREEMENTS, ...[law, budget, framework, committee, submit].map((s) => s.source)].map((s) => [s.url, s])).values()],
  };
}

export type KeyDate = Pick<DatedStep, "date" | "title" | "basis" | "approx" | "source"> & { id: string; status: DatedStep["status"] };
export const keyDates = (g: GovernmentInOffice = governmentInOffice): KeyDate[] =>
  g.dates.map(({ date, title, basis, approx, source, id, status }) => ({ date, title, basis, approx, source, id: id ?? date, status }));
export { stepState };
