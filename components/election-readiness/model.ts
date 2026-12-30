import type { SharedSeatContext } from "@/lib/election-lifecycle/types";
import type { BallotList } from "@/lib/ballot";
import type { NavGroup } from "@/lib/site";
import type { Lang } from "@/lib/i18n";
import { readiness } from "@/lib/i18n/election-readiness";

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

/**
 * The menus for where the country stands. Government leads once a government is in office or the seats are official;
 * through a campaign, the exit polls and the count, Elections and polls leads instead. No destination is ever dropped.
 */
export function phaseNavGroups(groups: readonly NavGroup[], phase: ReadinessPhase, lang: Lang, governing = false): readonly NavGroup[] {
  if (governing || phase === "official") return groups;
  const lead = (g: NavGroup) => (g.id === "elections" ? 0 : 1);
  return [...groups].sort((a, b) => lead(a) - lead(b)).map(g => g.id !== "elections" || phase === "campaign" ? g
    : { ...g, items: g.items.map(n => n.href.endsWith("/results") ? { ...n, description: readiness(lang).resultsNext } : n) });
}
