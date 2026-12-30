import { currentElection } from "../political-record/elections";
import { ELECTION, fingerprint } from "./core";
import type { PoliticalEvent, SourceRef } from "./types";

/**
 * The swearing-in, read from the Knesset's own open-data register (ParliamentInfo, KNS_PersonToPosition). The register
 * lists every prime minister's term with its government number and start date. The Knesset's web pages for governments
 * and coalition agreements answer automated readers with a script challenge and no text, so they cannot establish this.
 *
 * It establishes who is prime minister, in which government, since when. It does not say which lists are in the
 * coalition, so events carry no partyIds: ministers' party membership is not the same thing.
 */
const PRIME_MINISTER = 45;
const DUTY = "ראש הממשלה";

type Term = { rowId: number; person: string; knesset: number; government: number; start: string; finish: string | null };

/** Any row that does not match the register's known shape rejects the whole reading. */
export function parsePrimeMinisters(body: string): Term[] {
  const data = JSON.parse(body) as { value?: unknown };
  if (!Array.isArray(data.value) || !data.value.length) throw new Error("knesset_register_invalid");
  const day = (v: unknown) => {
    const d = typeof v === "string" ? v.match(/^(\d{4}-\d{2}-\d{2})T00:00:00/)?.[1] : undefined;
    if (!d || !Number.isFinite(Date.parse(d))) throw new Error("knesset_register_invalid");
    return d;
  };
  return data.value.map((r) => {
    const first = r?.KNS_Person?.FirstName, last = r?.KNS_Person?.LastName;
    if (
      r?.PositionID !== PRIME_MINISTER || r.DutyDesc !== DUTY || r.KNS_Person?.Id !== r.PersonID ||
      ![r.Id, r.KnessetNum, r.GovernmentNum].every((n) => Number.isSafeInteger(n) && n > 0) ||
      typeof first !== "string" || typeof last !== "string" || !first.trim() || !last.trim()
    )
      throw new Error("knesset_register_invalid");
    return {
      rowId: r.Id, person: `${first.trim()} ${last.trim()}`, knesset: r.KnessetNum, government: r.GovernmentNum,
      start: day(r.StartDate), finish: r.FinishDate === null ? null : day(r.FinishDate),
    };
  });
}

/**
 * One `government_formed` event for each government numbered after the one in office on election day. The outgoing
 * prime minister gets a new row when the new Knesset convenes, under the same government number: that is not a new
 * government. Two prime ministers for one new government (a rotation) count once, at the first start date.
 */
export function governmentsFormed(body: string, source: SourceRef, now: string): PoliticalEvent[] {
  if (source.authority !== "knesset") throw new Error("knesset_register_invalid");
  const terms = parsePrimeMinisters(body), today = now.slice(0, 10), term = currentElection().termNumber;
  const outgoing = terms.find((t) => t.start <= ELECTION && (!t.finish || t.finish > ELECTION));
  // Without the government of election day in the reading there is nothing to compare a new number with.
  if (!outgoing) throw new Error("knesset_register_invalid");
  const formed = new Map<number, Term>();
  for (const t of terms) {
    if (t.knesset !== term || t.government <= outgoing.government || t.start <= ELECTION || t.start > today) continue;
    const seen = formed.get(t.government);
    if (seen && seen.start === t.start && seen.person !== t.person) throw new Error("knesset_register_conflict");
    if (!seen || t.start < seen.start) formed.set(t.government, t);
  }
  return [...formed.values()].map((t) => {
    const stable = {
      type: "government_formed" as const, election: ELECTION, effectiveAt: t.start, partyIds: [] as string[],
      person: t.person, decision: null, proposalId: fingerprint({ person: t.person }), mandateKind: null,
      extensionMode: null, voteOutcome: null, durationDays: null,
    };
    const evidenceQuote = `DutyDesc: ${DUTY} · KNS_Person: ${t.person} · GovernmentNum: ${t.government} · KnessetNum: ${t.knesset} · StartDate: ${t.start}`;
    // The row's edit time changes without the fact changing, so the revision rests on the fields used.
    const revision = fingerprint({ ...stable, quote: evidenceQuote, rowId: t.rowId });
    return {
      ...stable, id: revision, revision, claimKey: fingerprint({ type: stable.type, government: t.government, sourceId: source.id }),
      publishedAt: null, observedAt: source.observedAt, status: "confirmed" as const, sources: [source], evidenceQuote,
      supersedes: null, templateKey: "government_formed",
    };
  });
}
