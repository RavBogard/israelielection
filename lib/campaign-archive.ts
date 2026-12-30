import { parties } from "./data";
import { finalResult, isFinal } from "./final-result";
import { israelDate } from "./home-since";
import { currentElection } from "./political-record/elections";
import type { SharedSeatContext } from "./election-lifecycle/types";

/**
 * The 2026 election archive (Daniel, 2026-12-30): once the result is final, the campaign's polls, forecast and ballot
 * lists are records of that election. They keep their addresses, sit under its edition page and leave the menus.
 */
export const ARCHIVE_PAGES = ["/polls", "/forecast", "/ballot"] as const;

const current = () => currentElection().electionDay === finalResult.election;
export const campaignArchived = (now: number) => current() && isFinal(israelDate(now));
export const archivePath = () => `/elections/${currentElection().id}`;

/** The certified result's own revision, so a link to it can be shared like any other seat snapshot. */
export const CERTIFIED_REVISION = `final-result-${finalResult.certified}`;

/**
 * The seats to judge the campaign by: the automatic record once it is official, otherwise the hand-checked final
 * result (data/final-result.json), so a certification the automatic record missed cannot leave the forecast unscored.
 */
export function decidedSeats(context: SharedSeatContext | null, now: number): SharedSeatContext | null {
  if (context?.seatStatus === "official" || !campaignArchived(now)) return context;
  const at = `${finalResult.certified}T12:00:00Z`, revision = CERTIFIED_REVISION;
  return {
    schemaVersion: 1, election: currentElection().id, revision, snapshotRevision: revision, sequence: context?.sequence ?? 0,
    updatedAt: at, publishedAt: finalResult.certified, observedAt: at, correctionOf: null,
    evidenceStage: "official", basis: "official_seats", seatStatus: "official", pointMethod: "published_official_allocation",
    pointSeats: Object.fromEntries(finalResult.lists.map((l) => [l.id, l.seats])),
    parties: finalResult.lists.map(({ id }) => {
      const p = parties.find((x) => x.id === id);
      return { id, label: p?.name ?? id, bloc: p?.bloc, profiled: !!p };
    }),
    sourceRefs: [{ id: revision, publisher: finalResult.approval.source.name, title: "Final result", url: finalResult.approval.source.url, authority: "cec", publishedAt: finalResult.approval.source.date, observedAt: finalResult.checked, captureHash: "" }], reasonCodes: [], freshness: { status: "complete", checkedAt: finalResult.checked, lastAttemptAt: null },
    officialVotes: { valid: finalResult.valid, byParty: Object.fromEntries(finalResult.lists.map((l) => [l.id, l.votes])) },
  };
}
