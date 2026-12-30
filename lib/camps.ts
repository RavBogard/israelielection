/**
 * Where each vote sits against the government in office: the lists now in the coalition, Ra'am (which votes with the
 * government from outside), the Joint List, and the opposition. 2022 lists are placed by the party that carries them on
 * today, so the two elections compare the same party families. lib/camps.test.ts holds data/camps.json to
 * data/government-in-office.json and data/voters-2026.json; when a party changes sides, the test fails until both agree.
 *
 * B'Yachad counts as coalition: eleven of the twelve members it elected now sit in coalition factions.
 */
import data from "@/data/camps.json";
import type { VoteMapElection } from "./votemap";

export const CAMPS = ["coalition", "raam", "jl", "opposition"] as const;
export type Camp = (typeof CAMPS)[number];
/** Ballot letters by camp for the two elections the government view covers, keyed by election date. */
export const CAMP_LETTERS = data as Record<string, Record<Camp, readonly string[]>>;
export const hasCamps = (date: string) => date in CAMP_LETTERS;

/** Votes by camp, plus "none": votes for parties with no part in this Knesset. */
export type CampVotes = Record<Camp | "none", number> & { valid: number };

/** Sums per-list votes (in `election.lists` order) into camps. Null when there are no valid votes or no camps that year. */
export function campVotes(election: Pick<VoteMapElection, "date" | "lists">, votes: number[], valid: number): CampVotes | null {
  const letters = CAMP_LETTERS[election.date];
  if (!letters || !(valid > 0)) return null;
  const of = (camp: Camp) => election.lists.reduce((n, l, i) => n + (letters[camp].includes(l.letters) ? votes[i] : 0), 0);
  const out = { coalition: of("coalition"), raam: of("raam"), jl: of("jl"), opposition: of("opposition") };
  return { ...out, none: valid - out.coalition - out.raam - out.jl - out.opposition, valid };
}
export const campRow = (election: Pick<VoteMapElection, "date" | "lists">, row: number[] | undefined) =>
  row ? campVotes(election, row.slice(4), row[3]) : null;

export type CampLead = { camp: Camp; share: number; step: 0 | 1 | 2 };
/** Upper edges of the map's lighter two shades; the third is everything above. */
export const LEAD_STEPS = [0.5, 0.7] as const;
/** The camp with the most votes, or null for no votes, a tie, or a town where parties outside the Knesset came first. */
export function campLead(v: CampVotes | null): CampLead | null {
  if (!v) return null;
  const [a, b] = CAMPS.map((camp) => ({ camp, n: v[camp] })).sort((x, y) => y.n - x.n);
  if (a.n === b.n || v.none >= a.n) return null;
  const share = a.n / v.valid;
  return { camp: a.camp, share, step: share < LEAD_STEPS[0] ? 0 : share < LEAD_STEPS[1] ? 1 : 2 };
}
