import type { SharedSeatContext } from "@/lib/election-lifecycle/types";
import type { BallotList } from "@/lib/ballot";

export type ReadinessPhase = "campaign" | "exit" | "counting" | "official";
export function readinessPhase(context: SharedSeatContext | null, closed = false): ReadinessPhase {
  return context?.seatStatus === "official" ? "official" : context?.evidenceStage === "counting" ? "counting" : context?.evidenceStage === "exit" || closed ? "exit" : "campaign";
}
/** Match identity, never names or guessed ideology. Unmatched rows remain explicitly unknown. */
export function ballotSeat(context: SharedSeatContext | null, list: Pick<BallotList, "id" | "profile">): number | null {
  if (!context) return null;
  for (const id of [list.profile, list.id]) if (id && Object.hasOwn(context.pointSeats, id)) return context.pointSeats[id];
  return null;
}
