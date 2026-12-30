/**
 * The 2026 vote by locality, for the vote map. It is the committee's file as the count store keeps it, offered only when
 * every tracked list's total equals the certified result in data/final-result.json. It does not wait for the automatic
 * record to recognise the certification, the same rule /results follows.
 */
import { readCountRecord, type CountRecord } from "./election-lifecycle/count-store";
import { parseGeography } from "./election-lifecycle/geography";
import { ballotLists } from "./ballot";
import { finalResult, votersOf, type FinalResult } from "./final-result";
import { monthYear } from "./geography-view";
import { currentElection } from "./political-record/elections";
import { CURRENT_LIST_NAMES } from "./votemap-visual";
import type { VoteMapElection } from "./votemap";

/** Lists named on the map: at least 1% of the national vote, as in the earlier elections. */
const NAMED = 0.01;

export function certifiedLocalities(record: Pick<CountRecord, "raw" | "current"> | null, final: FinalResult = finalResult): VoteMapElection | null {
  if (!record?.raw || !record.current) return null;
  const fetched = record.current.sourceUpdatedAt ?? record.current.capturedAt;
  let geo;
  try {
    geo = parseGeography(record.raw, fetched, null);
  } catch {
    return null;
  }
  const totals = new Map(geo.lists.map((l) => [l.id, geo.rows.reduce((n, r) => n + r.votes[l.id], geo.envelopes.votes[l.id])]));
  if (geo.totals.valid !== final.valid || geo.totals.voted !== votersOf(final)) return null;
  if (final.lists.some((l) => totals.get(l.id) !== l.votes)) return null;
  const named = geo.lists.filter((l) => totals.get(l.id)! / final.valid >= NAMED).sort((a, b) => totals.get(b.id)! - totals.get(a.id)!);
  const known = new Set(named.map((l) => l.id));
  const rest = (votes: Record<string, number>) => geo.lists.reduce((n, l) => n + (known.has(l.id) ? 0 : votes[l.id]), 0);
  const election = currentElection();
  return {
    id: election.id, label: monthYear(final.election), date: final.election, knesset: election.termNumber,
    source: { results: "https://votes26.bechirot.gov.il/nationalresults", csv: geo.source.url, sha256: geo.source.captureHash ?? "", fetched },
    lists: named.map((l) => ({
      letters: l.letters, name: CURRENT_LIST_NAMES[l.id] ?? ballotLists.find((b) => b.letters === l.letters)?.name ?? l.letters,
      votes: totals.get(l.id)!, seats: final.lists.find((f) => f.id === l.id)?.seats ?? 0,
    })),
    national: { ...geo.totals, other: rest(Object.fromEntries(totals)) },
    envelopes: { valid: geo.envelopes.valid, votes: named.map((l) => geo.envelopes.votes[l.id]), other: rest(geo.envelopes.votes) },
    rows: geo.rows.map((r) => [r.code, r.eligible, r.voted, r.valid, ...named.map((l) => r.votes[l.id])]),
  };
}

export const readCertifiedLocalities = async () => certifiedLocalities(await readCountRecord());
