/**
 * Where each vote sits against the government in office: the lists now in the coalition, Ra'am (which votes with the
 * government from outside), the Joint List, and the opposition. 2022 lists are placed by the party that carries them on
 * today, so the two elections compare the same party families. lib/camps.test.ts holds data/camps.json to
 * data/government-in-office.json and data/voters-2026.json; when a party changes sides, the test fails until both agree.
 *
 * B'Yachad's 2026 votes stand apart: six of the members it elected joined Yashar!, five sit as Yesh Atid and Naftali
 * Bennett is in opposition, and a ballot cannot be split between them. Yesh Atid ran alone in 2022 and is in the coalition
 * today, so its votes that year are the coalition's. To compare the two elections, CHANGE_CAMPS adds B'Yachad to the
 * coalition, because 2022's Yesh Atid and National Unity became 2026's Yashar! and B'Yachad with no one-to-one match.
 */
import data from "@/data/camps.json";
import type { VoteMapElection } from "./votemap";

export const CAMPS = ["coalition", "byachad", "raam", "jl", "opposition"] as const;
export type Camp = (typeof CAMPS)[number];
/** Ballot letters by camp for the two elections the government view covers, keyed by election date. */
export const CAMP_LETTERS = data as Record<string, Record<Camp, readonly string[]>>;
export const hasCamps = (date: string) => date in CAMP_LETTERS;

/** The groups that can be compared between the two elections. */
export const CHANGE_CAMPS = { government: ["coalition", "byachad"], raam: ["raam"], jl: ["jl"], opposition: ["opposition"] } as const satisfies Record<string, readonly Camp[]>;
export type ChangeCamp = keyof typeof CHANGE_CAMPS;
export const changeVotes = (v: CampVotes, group: ChangeCamp) => CHANGE_CAMPS[group].reduce((n, c) => n + v[c], 0);
/** The lists of one election that make up a group, in the election file's order. */
export const changeLists = (election: Pick<VoteMapElection, "date" | "lists">, group: ChangeCamp) =>
  election.lists.filter((l) => CHANGE_CAMPS[group].some((c) => CAMP_LETTERS[election.date]?.[c].includes(l.letters))).map((l) => l.name);

/** Votes by camp, plus "none": votes for parties with no part in this Knesset. */
export type CampVotes = Record<Camp | "none", number> & { valid: number };

/** Sums per-list votes (in `election.lists` order) into camps. Null when there are no valid votes or no camps that year. */
export function campVotes(election: Pick<VoteMapElection, "date" | "lists">, votes: number[], valid: number): CampVotes | null {
  const letters = CAMP_LETTERS[election.date];
  if (!letters || !(valid > 0)) return null;
  const of = (camp: Camp) => election.lists.reduce((n, l, i) => n + (letters[camp].includes(l.letters) ? votes[i] : 0), 0);
  const out = { coalition: of("coalition"), byachad: of("byachad"), raam: of("raam"), jl: of("jl"), opposition: of("opposition") };
  return { ...out, none: valid - out.coalition - out.byachad - out.raam - out.jl - out.opposition, valid };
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
