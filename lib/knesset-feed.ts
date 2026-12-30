/** Reads the Knesset's open data feed into the two member-and-vote files. Pure apart from the injected fetcher; run by scripts/jobs/knesset-votes.mts. */
import type { Cast, Member, PlenumVote, VoteKind } from "./knesset";
import { FEED_URL } from "./knesset";

export type Row = Record<string, unknown>;
const RESULT: Record<number, Cast> = { 6: "present", 7: "for", 8: "against", 9: "abstained" };
/** Factions whose sitting place follows from the Knesset's own id. 1111 (B'Yachad) has split, so its newcomers are placed by hand. */
const FACTION: Record<number, string> = { 1112: "dem", 1113: "likud", 1114: "rz", 1115: "jl", 1116: "shas", 1117: "utj", 1118: "yashar", 1119: "yb", 1121: "otzma", 1123: "raam", 1124: "zehut" };
const MEMBER_POSITION = 54;

/** Votes on one clause or one amendment ("סעיף", "הסתייגות"), which the page counts but does not list. */
export const isDetail = (subject: unknown) => typeof subject === "string" && /הסתייגות|סעיף/.test(subject);
export function kindOf(title: string, forOption: string): VoteKind {
  if (/אי[ -־]?אמון/.test(title)) return "noConfidence";
  if (/כינון הממשלה/.test(title)) return "confidence";
  if (/קריאה (ה)?שלישית/.test(forOption) && !/להעביר/.test(forOption)) return "final";
  return /הצעת חוק/.test(title) ? "first" : "other";
}

export async function readAll(path: string, query: Record<string, string>, fetcher: typeof fetch): Promise<Row[]> {
  const q = Object.entries({ ...query, $count: "true" }).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join("&");
  const rows: Row[] = [];
  let total = Infinity;
  while (rows.length < total) {
    const res = await fetcher(`${FEED_URL}${path}?${q}&$skip=${rows.length}`, { cache: "no-store", signal: AbortSignal.timeout(30_000), headers: { Accept: "application/json" } });
    if (!res.ok) throw new Error(`Knesset feed: HTTP ${res.status} for ${path}`);
    const body = await res.json() as { value?: Row[]; "@odata.count"?: number };
    if (!Array.isArray(body.value) || typeof body["@odata.count"] !== "number") throw new Error(`Knesset feed: unexpected answer for ${path}`);
    total = body["@odata.count"];
    if (!body.value.length && rows.length < total) throw new Error(`Knesset feed: ${path} stopped at ${rows.length} of ${total}`);
    rows.push(...body.value);
  }
  return rows;
}
export const day = (v: unknown) => (typeof v === "string" ? v.slice(0, 10) : null);

/** Applies arrivals and departures. Throws, changing nothing, when a newcomer cannot be placed or the house is not 120. */
export async function readMembers(known: Member[], knesset: number, fetcher: typeof fetch = fetch): Promise<Member[]> {
  const rows = await readAll("KNS_PersonToPosition", { $filter: `KnessetNum eq ${knesset} and PositionID eq ${MEMBER_POSITION}`, $orderby: "Id" }, fetcher);
  const next = known.map((m) => ({ ...m }));
  const strangers: string[] = [];
  for (const id of new Set(rows.map((r) => Number(r.PersonID)))) {
    const mine = rows.filter((r) => Number(r.PersonID) === id);
    const open = mine.find((r) => !r.FinishDate), last = mine.map((r) => day(r.FinishDate) ?? "").sort().at(-1) ?? null;
    const m = next.find((x) => x.id === id);
    if (m) {
      m.to = open ? null : last;
      const official = Number((open ?? mine.at(-1)!).FactionID);
      if (official !== m.officialFaction) { m.officialFaction = official; if (FACTION[official]) m.faction = FACTION[official]; }
      continue;
    }
    const seat = open ?? mine.at(-1)!, official = Number(seat.FactionID), faction = FACTION[official];
    if (!faction) { strangers.push(`${id} (faction ${official})`); continue; }
    const person = (await readAll("KNS_Person", { $filter: `Id eq ${id}` }, fetcher))[0];
    const he = `${person?.FirstName ?? ""} ${person?.LastName ?? ""}`.trim();
    if (!he) throw new Error(`Knesset feed: no name for ${id}`);
    next.push({ id, name: he, he, faction, officialFaction: official, from: day(seat.StartDate)!, to: open ? null : last });
  }
  if (strangers.length) throw new Error(`Place these members by hand in data/knesset-members.json: ${strangers.join(", ")}`);
  const sitting = next.filter((m) => !m.to).length;
  if (sitting !== 120) throw new Error(`The feed gives ${sitting} sitting members, not 120`);
  return next;
}

/** Every whole-item vote since the given day, and how many clause and amendment votes were left out. */
export async function readVotes(since: string, members: Member[], known: PlenumVote[], fetcher: typeof fetch = fetch): Promise<{ votes: PlenumVote[]; detailVotes: number }> {
  const rows = await readAll("KNS_PlenumVote", { $filter: `VoteDateTime ge ${since}T00:00:00Z`, $orderby: "Id" }, fetcher);
  const unique = [...new Map(rows.map((r) => [Number(r.Id), r])).values()]; // the feed repeats the government vote
  const ids = new Set(members.map((m) => m.id));
  const votes: PlenumVote[] = [];
  for (const r of unique.filter((x) => !isDetail(x.VoteSubject))) {
    const id = Number(r.Id), title = String(r.VoteTitle ?? "").trim();
    const vote: PlenumVote = { id, at: String(r.VoteDateTime).slice(0, 16), title, kind: known.find((v) => v.id === id)?.kind ?? kindOf(title, String(r.ForOptionDesc ?? "")), for: [], against: [], abstained: [], present: [] };
    for (const x of await readAll("KNS_PlenumVoteResult", { $filter: `VoteID eq ${id}`, $orderby: "MkId" }, fetcher)) {
      const cast = RESULT[Number(x.ResultCode)], mk = Number(x.MkId);
      if (!cast) throw new Error(`Vote ${id}: unknown result code ${String(x.ResultCode)}`);
      if (!ids.has(mk)) throw new Error(`Vote ${id}: member ${mk} is not in data/knesset-members.json`);
      vote[cast].push(mk);
    }
    votes.push(vote);
  }
  const lost = known.filter((v) => !votes.some((x) => x.id === v.id));
  if (lost.length) throw new Error(`The feed no longer lists ${lost.map((v) => v.id).join(", ")}`);
  return { votes: votes.sort((a, b) => a.at.localeCompare(b.at) || a.id - b.id), detailVotes: unique.filter((x) => isDetail(x.VoteSubject)).length };
}
