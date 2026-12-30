import { beforeEach, describe, expect, it, vi } from "vitest";
import { CERTIFIED_REVISION } from "./campaign-archive";
import { emptyLedger, resolveLifecycle } from "./election-lifecycle/resolver";
import { finalResult } from "./final-result";
import { publicLifecycle } from "./seat-context-server";

const mocks = vi.hoisted(() => ({ lifecycle: vi.fn(), now: 0 }));
vi.mock("./election-lifecycle/server", () => ({ getElectionLifecycle: mocks.lifecycle }));
vi.mock("./results-live", () => ({ resultsNow: () => mocks.now }));

const before = Date.parse("2026-11-03T12:00:00Z"), after = Date.parse("2026-12-30T12:00:00Z");
const record = resolveLifecycle(emptyLedger(), "2026-12-30T12:00:00Z");

describe("the seats readers are given", () => {
  beforeEach(() => { mocks.lifecycle.mockReset().mockResolvedValue(record); mocks.now = after; });

  it("are the certified result once it is final, though the automatic record still holds an estimate", async () => {
    const snapshot = (await publicLifecycle())!;
    expect(record.seatContext.seatStatus).toBe("estimated");
    expect(snapshot.seatContext).toMatchObject({ seatStatus: "official", basis: "official_seats", revision: CERTIFIED_REVISION });
    expect(snapshot.seatContext.pointSeats.likud).toBe(finalResult.lists.find((l) => l.id === "likud")!.seats);
    expect(snapshot.politics).toBe(record.politics);
  });
  it("are the record's own before then, and for a saved snapshot", async () => {
    mocks.now = before;
    expect((await publicLifecycle())!.seatContext).toBe(record.seatContext);
    mocks.now = after;
    expect((await publicLifecycle({ revision: record.seatContext.revision }))!.seatContext).toBe(record.seatContext);
  });
  it("can be shared by the certified result's own link", async () => {
    const pinned = (await publicLifecycle({ revision: CERTIFIED_REVISION }))!;
    expect(pinned.selection).toMatchObject({ mode: "pinned", seatRevision: CERTIFIED_REVISION });
    mocks.now = before;
    expect(await publicLifecycle({ revision: CERTIFIED_REVISION })).toBeNull();
  });
  it("stay unavailable when the record cannot be read", async () => {
    mocks.lifecycle.mockResolvedValue(null);
    expect(await publicLifecycle()).toBeNull();
  });
});
