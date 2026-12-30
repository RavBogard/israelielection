/**
 * The 120 members and their recorded votes, from data/knesset-members.json and data/knesset-votes.json. Both come from
 * the Knesset's open data feed (ParliamentInfo: KNS_PersonToPosition, KNS_PlenumVote, KNS_PlenumVoteResult), which
 * lists a member under a vote only if they cast one or registered as present. A missing name is "no vote recorded":
 * never an abstention, and never evidence of why.
 */
import membersJson from "@/data/knesset-members.json";
import votesJson from "@/data/knesset-votes.json";
import { governmentInOffice, type GovernmentInOffice, type Role } from "./government-in-office";

export type Member = {
  /** The Knesset's person id, the same in the member and vote records. */
  id: number; name: string; he: string;
  /** Where the member sits today, an id in government-in-office.json. */
  faction: string;
  /** The Knesset's own faction id. 1111 (B'Yachad) still held Yesh Atid, Bennett and the six who joined Yashar! on 2026-12-30. */
  officialFaction: number;
  from: string; to: string | null; replaced?: number;
  /** Keeps the page's address when the English spelling of the name is corrected (lib/knesset-people.ts). */
  slug?: string;
};
export type VoteKind = "confidence" | "noConfidence" | "final" | "first" | "other";
export type PlenumVote = { id: number; at: string; title: string; kind: VoteKind; for: number[]; against: number[]; abstained: number[]; present: number[] };
export type Cast = "for" | "against" | "abstained" | "present";
export const CASTS: readonly Cast[] = ["for", "against", "abstained", "present"];

/** The day this Knesset was sworn in. */
export const OPENED = "2026-11-10";

export const members = membersJson.members as Member[];
export const sitting = members.filter((m) => !m.to);
export const votes = votesJson.votes as PlenumVote[];
export const votesMeta = { checked: votesJson.checked, since: votesJson.since, detailVotes: votesJson.detailVotes, electionId: votesJson.electionId };
export const FEED_URL = "https://knesset.gov.il/OdataV4/ParliamentInfo/";
export const voteUrl = (id: number) => `${FEED_URL}KNS_PlenumVoteResult?$filter=VoteID%20eq%20${id}`;

const byId = new Map(members.map((m) => [m.id, m]));
export const memberById = (id: number) => byId.get(id);

export const castOf = (v: PlenumVote, id: number): Cast | null => CASTS.find((c) => v[c].includes(id)) ?? null;

/** Could this member have voted? On the day a seat changes hands the feed gives no hour, so that day counts only if a vote is recorded. */
export function couldVote(v: PlenumVote, m: Member): boolean {
  const day = v.at.slice(0, 10);
  return castOf(v, m.id) !== null || ((m.from < day || m.from === OPENED) && (!m.to || m.to > day));
}

/** How a party split on a vote. Its line is what most of its members who voted for or against did; a tie, or one voter, sets no line. */
export function partyLine(v: PlenumVote, faction: string, all: Member[] = members): "for" | "against" | null {
  const n = (c: "for" | "against") => v[c].filter((id) => all.some((m) => m.id === id && m.faction === faction)).length;
  const f = n("for"), a = n("against");
  return f + a < 2 || f === a ? null : f > a ? "for" : "against";
}

/** Voted for when most of the party voted against, or the other way round. Abstaining and not voting are not counted. */
export function brokeRanks(v: PlenumVote, m: Member, all: Member[] = members): boolean {
  const cast = castOf(v, m.id), line = partyLine(v, m.faction, all);
  return (cast === "for" || cast === "against") && line !== null && cast !== line;
}

export type Record120 = { member: Member; recorded: number; possible: number; broke: PlenumVote[] };
export const recordOf = (m: Member, list: PlenumVote[] = votes): Record120 => ({
  member: m, recorded: list.filter((v) => castOf(v, m.id)).length, possible: list.filter((v) => couldVote(v, m)).length, broke: list.filter((v) => brokeRanks(v, m)),
});

/** Votes by what each member's faction is to the government today. */
export function byRole(v: PlenumVote, cast: Cast, g: GovernmentInOffice = governmentInOffice): Record<Role, number> {
  const role = new Map(g.factions.map((f) => [f.id, f.role]));
  const out: Record<Role, number> = { coalition: 0, support: 0, abstained: 0, opposition: 0 };
  for (const id of v[cast]) { const r = role.get(byId.get(id)?.faction ?? ""); if (r) out[r]++; }
  return out;
}

/** Votes with members on both sides: the ones that show whose votes the government rests on. */
export const contested = (list: PlenumVote[] = votes) => list.filter((v) => v.for.length > 0 && v.against.length > 0);
/** Contested votes the coalition's own members would not have won, had everyone else on their side stayed out. */
export const neededOutside = (list: PlenumVote[] = votes) => contested(list).filter((v) => byRole(v, "for").coalition <= v.against.length);
/** The page's note on blank cells says the coalition sits out no-confidence motions; it shows only while that is so. */
export const coalitionSitsOutNoConfidence = (list: PlenumVote[] = votes) => {
  const motions = list.filter((v) => v.kind === "noConfidence");
  return motions.length > 0 && motions.every((v) => byRole(v, "for").coalition + byRole(v, "against").coalition === 0);
};
