/**
 * How Israel voted in 2026 against 2022. The 2026 national totals are the certified ones (data/final-result.json);
 * the 2022 figures are read from the committee's file behind the vote map. Town figures come only from the stored
 * committee file, and only when its totals equal the certified ones.
 */
import final from "@/data/final-result.json";
import data from "@/data/voters-2026.json";
import v2022 from "@/public/vote-map/2022.json";
import { CAMP_LETTERS, CAMPS, type Camp } from "./camps";
import { COMMUNITY_TOWNS } from "./communities-2026";
import type { GeographySnapshot } from "./election-lifecycle/types";
import type { VoteMapElection } from "./votemap";

export const voters = data;
export type SourceId = keyof typeof data.sources;
export type VoterBloc = "net" | "opp" | "arab";
export const THRESHOLD = 0.0325;
const prior = v2022 as VoteMapElection;
export const certified = { date: final.certified, eligible: final.eligible, valid: final.valid, invalid: final.invalid, voted: final.valid + final.invalid };
const votes26: Record<string, number> = Object.fromEntries(final.lists.map((l) => [l.id, l.votes]));
const sum = (ns: number[]) => ns.reduce((a, b) => a + b, 0);
const votes22 = (letters: string) => prior.lists.find((l) => l.letters === letters)!.votes;

/** Each party family, its lists' votes in both elections. Families keep lists that fell below the threshold. */
export const families = data.families.map((f) => {
  const then = sum(f.letters2022.map(votes22)), now = sum(f.ids2026.map((id) => votes26[id]));
  return { ...f, bloc: f.bloc as VoterBloc, then, now, change: now - then, shareThen: then / prior.national.valid, shareNow: now / certified.valid };
});
export const blocChange = (bloc: VoterBloc) => sum(families.filter((f) => f.bloc === bloc).map((f) => f.change));

export type RollPart = { id: VoterBloc | "below" | "invalid" | "none"; n: number };
/** Everyone on the voter roll, by what became of their vote. Blocs hold only lists that won seats. */
export function rollParts(year: 2022 | 2026): { eligible: number; parts: RollPart[] } {
  const now = year === 2026;
  const { eligible, voted, valid } = now ? certified : prior.national;
  const seated = (f: (typeof data.families)[number]) =>
    now ? sum(f.ids2026.map((id) => votes26[id])) : sum(prior.lists.filter((l) => f.letters2022.includes(l.letters) && l.seats > 0).map((l) => l.votes));
  const bloc = (id: VoterBloc) => sum(data.families.filter((f) => f.bloc === id).map(seated));
  const [net, opp, arab] = [bloc("net"), bloc("opp"), bloc("arab")];
  return { eligible, parts: [
    { id: "net", n: net }, { id: "opp", n: opp }, { id: "arab", n: arab },
    { id: "below", n: valid - net - opp - arab }, { id: "invalid", n: voted - valid }, { id: "none", n: eligible - voted },
  ] };
}

/** The lists that came nearest the threshold without passing it, both elections. */
export const nearMisses = [
  { year: 2022, name: "Meretz", votes: votes22("מרצ"), line: prior.national.valid * THRESHOLD },
  { year: 2022, name: "Balad", votes: votes22("ד"), line: prior.national.valid * THRESHOLD },
  { year: 2026, name: "The Reservists–Economic", votes: votes26.res, line: certified.valid * THRESHOLD },
  { year: 2026, name: "Amcha Yisrael", votes: votes26.poi, line: certified.valid * THRESHOLD },
];

const localTurnout = (rows: number[][]) => sum(rows.map((r) => r[2])) / sum(rows.map((r) => r[1]));
/** Turnout inside localities, in percent; envelope votes are left out of both elections. */
export const turnoutRows = [
  { label: "All localities", then: localTurnout(prior.rows) * 100, now: data.turnout.allLocalities2026 },
  ...data.turnout.rows.map((r) => ({ label: r.label, then: localTurnout(prior.rows.filter((x) => x[0] === r.code)) * 100, now: r.now })),
].map((r) => ({ ...r, change: r.now - r.then }));

export type TownGroup = { slug: string; towns: string[]; turnout: [number, number]; blocs: [Record<VoterBloc, number>, Record<VoterBloc, number>]; top: { id: string; share: number }[];
  /** Shares by side of the government in office, 2022 then 2026 (lib/camps.ts). */
  camps: [Record<Camp, number>, Record<Camp, number>];
  /** Every tracked list's 2026 share in these towns, by profile id. */
  lists: Record<string, number> };
export type VoterTownsResponse = { state: "ready"; groups: TownGroup[] } | { state: "unavailable" };
/** The community town groups in both elections, or nothing unless the file is the certified count and holds every town. */
export function townGroups(geo: Pick<GeographySnapshot, "lists" | "rows" | "totals">, total: { valid: number; voted: number } = certified): VoterTownsResponse {
  if (geo.totals.valid !== total.valid || geo.totals.voted !== total.voted) return { state: "unavailable" };
  const now = new Map(geo.rows.map((r) => [r.code, r])), then = new Map(prior.rows.map((r) => [r[0], r]));
  const groups: TownGroup[] = [];
  for (const [slug, def] of Object.entries(COMMUNITY_TOWNS)) {
    const a = def.towns.map((t) => then.get(t.code)), b = def.towns.map((t) => now.get(t.code));
    if (a.some((r) => !r) || b.some((r) => !r)) return { state: "unavailable" };
    const rows22 = a as number[][], rows26 = b as GeographySnapshot["rows"];
    const valid22 = sum(rows22.map((r) => r[3])), valid26 = sum(rows26.map((r) => r.valid));
    const list22 = (letters: string) => sum(rows22.map((r) => r[4 + prior.lists.findIndex((l) => l.letters === letters)]));
    const list26 = (id: string) => sum(rows26.map((r) => r.votes[id] ?? 0));
    const of = (bloc: VoterBloc): [number, number] => {
      const fs = data.families.filter((f) => f.bloc === bloc);
      return [sum(fs.flatMap((f) => f.letters2022.map(list22))) / valid22, sum(fs.flatMap((f) => f.ids2026.map(list26))) / valid26];
    };
    const [net, opp, arab] = [of("net"), of("opp"), of("arab")];
    const side = (year: string, votes: (letters: string) => number, valid: number) =>
      Object.fromEntries(CAMPS.map((c) => [c, sum(CAMP_LETTERS[year][c].map(votes)) / valid])) as Record<Camp, number>;
    const byLetters = new Map(geo.lists.map((l) => [l.letters, l.id]));
    groups.push({
      camps: [side(prior.date, list22, valid22), side(final.election, (l) => (byLetters.has(l) ? list26(byLetters.get(l)!) : 0), valid26)],
      lists: Object.fromEntries(final.lists.map((l) => [l.id, list26(l.id) / valid26])),
      slug, towns: def.towns.map((t) => t.name),
      turnout: [localTurnout(rows22), sum(rows26.map((r) => r.voted)) / sum(rows26.map((r) => r.eligible))],
      blocs: [{ net: net[0], opp: opp[0], arab: arab[0] }, { net: net[1], opp: opp[1], arab: arab[1] }],
      top: geo.lists.map((l) => ({ id: l.id, share: list26(l.id) / valid26 })).sort((x, y) => y.share - x.share).slice(0, 3),
    });
  }
  return { state: "ready", groups };
}
