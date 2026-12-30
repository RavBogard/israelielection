import { cache } from "react";
import { CERTIFIED_REVISION, decidedSeats } from "./campaign-archive";
import { getElectionLifecycle } from "./election-lifecycle/server";
import type { ElectionLifecycleSnapshot, LifecycleSelection } from "./election-lifecycle/types";
import { resultsNow } from "./results-live";

/**
 * What readers see: the automatic record, with the certified result as its seats once the result is final. The record
 * never recognised the certification, so on its own it still offers the last projection from election night. A saved
 * snapshot keeps the seats it was saved with. The record itself is not changed.
 */
export async function publicLifecycle(selection: LifecycleSelection = {}): Promise<ElectionLifecycleSnapshot | null> {
  const certified = selection.revision === CERTIFIED_REVISION;
  const snapshot = await getElectionLifecycle(certified ? { ...selection, revision: undefined } : selection);
  if (!snapshot || (selection.revision && !certified)) return snapshot;
  const seatContext = decidedSeats(snapshot.seatContext, resultsNow())!;
  if (certified && seatContext.seatStatus !== "official") return null;
  return {
    ...snapshot,
    seatContext,
    ...(certified ? { selection: { mode: "pinned" as const, seatRevision: seatContext.revision, politics: "current" as const } } : {}),
  };
}

/** Primitive keys share one qualified snapshot across the shell and all server consumers in a render. */
export const lifecycleForRender = cache(async (revision?: string) =>
  publicLifecycle(revision ? { revision } : {}),
);
export const seatContextForRender = cache(async (revision?: string) =>
  (await lifecycleForRender(revision))?.seatContext ?? null,
);
