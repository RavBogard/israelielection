import callsJson from "@/data/calls.json";
import { votes, type PlenumVote } from "./knesset";

/**
 * Vote day: while the Knesset is due to vote on something big, and through the day after, the home page's 120 seats and
 * the Coalition Builder open on that vote. Which votes are big is data/calls.json. Its `day` is the day the Knesset
 * announced, set by hand; `vote` is the recorded result. docs/vote-day.md says what to do and when.
 */
export type BigVote = { id: string; stop: string; day: string | null; vote: number | null; title: string; passed: string; failed: string };
export type VoteDay = { id: string; /** The moment the 120 seats open on. Null on the day itself, when today's seats ask the question. */ slug: string | null } & ({ state: "today"; title: string } | { state: "held"; title: string; for: number; against: number });

/** Where a result can be seen in the 120 seats (lib/hall/moments.ts). */
const HELD: Record<string, string> = { "draft-law": "draft-law-vote", budget: "budget-vote" };
const nextDay = (iso: string) => new Date(Date.parse(iso) + 86_400_000).toISOString().slice(0, 10);

export const bigVotes = callsJson.calls as BigVote[];
/** A big vote's recorded result, once `vote` names one that is in the record. */
export function resultOf(c: BigVote, record: PlenumVote[] = votes) {
  const v = c.vote == null ? undefined : record.find((x) => x.id === c.vote);
  return v && { vote: v, passed: v.for.length > v.against.length, title: v.for.length > v.against.length ? c.passed : c.failed };
}
export const dueToday = (c: BigVote, today: string) => c.day === today && c.vote == null;

export function voteDay(today: string, list: BigVote[] = bigVotes, record: PlenumVote[] = votes): VoteDay | null {
  for (const c of list) {
    const r = resultOf(c, record), day = r?.vote.at.slice(0, 10);
    if (r && day && (today === day || today === nextDay(day))) return { id: c.id, slug: HELD[c.id], state: "held", title: r.title, for: r.vote.for.length, against: r.vote.against.length };
    if (dueToday(c, today)) return { id: c.id, slug: null, state: "today", title: c.title };
  }
  return null;
}
