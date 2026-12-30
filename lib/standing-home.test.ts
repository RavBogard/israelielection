import { describe, expect, it } from "vitest";
import { REGULAR_ELECTION } from "./government-endings";
import { fromHandRecord, isHebrewLeapYear, nextElectionDue, standingGovernment, swornGovernment } from "./standing-home";
import { governingSnapshot, formingSnapshot } from "./fixtures/standing-home";
import { governmentInOffice } from "./government-in-office";

describe("swornGovernment", () => {
  it("reads the sworn-in government only from a confirmed Knesset record of it", () => {
    const g = swornGovernment(governingSnapshot())!;
    expect(g.person).toBe("Fixture Person");
    expect(g.coalition.sort()).toEqual(["dem", "likud", "otzma", "rz", "shas", "utj", "yb"].sort());
    expect(g.coalitionSeats).toBe(68);
    expect(g.swornAt).toBe("2026-12-15T15:00:00Z");
  });
  it("stays off while forming, with no snapshot, or before the seats are official", () => {
    expect(swornGovernment(formingSnapshot())).toBeNull();
    expect(swornGovernment(null)).toBeNull();
    const s = governingSnapshot();
    s.seatContext.seatStatus = "provisional";
    expect(swornGovernment(s)).toBeNull();
  });
  it("falls back to the cabinet lists of the same person's proposal when the event names none", () => {
    const s = governingSnapshot();
    s.politics.events[0].partyIds = [];
    s.politics.proposals = [{ id: "p", person: "Fixture Person", decisions: [{ partyId: "likud", decision: "cabinet", sourceEventIds: [] }, { partyId: "shas", decision: "support", sourceEventIds: [] }] }];
    expect(swornGovernment(s)!.coalition).toEqual(["likud"]);
  });
});

describe("standingGovernment", () => {
  const at = (day: string) => Date.parse(`${day}T12:00:00Z`);
  it("uses the hand-checked record from its swearing-in, with or without a snapshot", () => {
    expect(standingGovernment(null, at("2026-12-09"))).toBeNull();
    expect(standingGovernment(null, at("2026-12-10"))!.person).toBe(governmentInOffice.pm);
  });
  it("gives way to an automatic record of a later swearing-in, and not to an earlier one", () => {
    const s = governingSnapshot();
    expect(standingGovernment(s, at("2026-12-30"))!.person).toBe("Fixture Person");
    s.politics.events[0].effectiveAt = "2026-12-10T15:00:00Z";
    expect(standingGovernment(s, at("2026-12-30"))!.person).toBe(governmentInOffice.pm);
  });
  it("drops the budget deadline once it has passed", () => {
    expect(fromHandRecord(governmentInOffice, "2027-05-09").budget?.date).toBe("2027-05-09");
    expect(fromHandRecord(governmentInOffice, "2027-05-10").budget).toBeNull();
  });
});

describe("nextElectionDue", () => {
  it("is the third Tuesday of Heshvan in the year a four-year term ends", () => {
    // The 25th Knesset, elected 1 November 2022, was due to be replaced on 27 October 2026.
    expect(nextElectionDue("2022-11-01")).toBe("2026-10-27");
  });
  it("is the first Tuesday when the Hebrew year before was a leap year", () => {
    expect([5784, 5787, 5790].map(isHebrewLeapYear)).toEqual([true, true, true]);
    expect([5785, 5786, 5788, 5789].map(isHebrewLeapYear)).toEqual([false, false, false, false]);
    expect(nextElectionDue("2026-10-27")).toBe("2030-10-29");
  });
  it("is the same date on the home page and on the page about how the government could end", () => {
    expect(nextElectionDue("2026-10-27")).toBe(REGULAR_ELECTION);
  });
});
