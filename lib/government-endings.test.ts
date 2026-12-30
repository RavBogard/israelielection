import { describe, expect, it } from "vitest";
import { arrangement, arrangementWarnings } from "./coalition-arrangement";
import { MAJORITY } from "./coalition";
import { pledgeRules } from "./data";
import { addDays } from "./formation";
import { budgetDeadline, budgetElection, coalitionWith, countVotes, dissolvedOn, endings, fullRoute, lawPassed, pathDates, placedStep, REGULAR_ELECTION, utjFree, utjReleased, voteUnits, watched } from "./government-endings";
import { governmentInOffice as g } from "./government-in-office";
import { pledgeOutcomes, sittingCabinet, sittingParties, sittingPoll, sittingRoles, sittingRules } from "./sitting-house";

const count = (id: string) => { const s = endings.scenarios.find((x) => x.id === id)!; return countVotes(s.votes, endings.tests.find((t) => t.id === s.test)!.rule); };
const hebrew = new Intl.DateTimeFormat("en-u-ca-hebrew", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

describe("vote arithmetic", () => {
  it("splits the house into 120 seats, dissenters apart", () => {
    expect(voteUnits().reduce((n, u) => n + u.seats, 0)).toBe(120);
    expect(endings.dissenters).toHaveLength(4);
    for (const d of endings.dissenters) { expect(g.factions.find((f) => f.id === d.faction)?.role).toBe("coalition"); expect(g.vote.note).toContain(d.name); }
  });
  it("sets every unit in every scenario", () => {
    const ids = voteUnits().map((u) => u.id).sort();
    for (const s of endings.scenarios) expect(Object.keys(s.votes).sort(), s.id).toEqual(ids);
  });
  it("reproduces the confidence vote but for the absent member", () => {
    expect(count("december")).toMatchObject({ for: g.vote.for, against: g.vote.against + g.vote.absent, abstain: g.vote.abstained, passes: true });
  });
  it("matches what each scenario's text says", () => {
    expect(count("no-raam")).toMatchObject({ for: 50, against: 51, passes: false });
    expect(count("no-utj")).toMatchObject({ for: 53, against: 56, passes: false });
    expect(count("dissenters-return")).toMatchObject({ for: 54, against: 47, passes: true });
    expect(count("dissolve-utj")).toMatchObject({ for: 56, short: 5, passes: false });
    expect(count("dissolve-raam")).toMatchObject({ for: 64, passes: true });
    expect(count("dissolve-jl")).toMatchObject({ for: 62, passes: true });
    expect(count("replace-net")).toMatchObject({ for: 56, short: 5, passes: false });
  });
  it("a tie does not pass a budget, and 60 does not dissolve", () => {
    const units = [{ id: "a", name: "a", seats: 60 }, { id: "b", name: "b", seats: 60 }];
    expect(countVotes({ a: "for", b: "against" }, "majority-voting", units)).toMatchObject({ passes: false, short: 1 });
    expect(countVotes({ a: "for", b: "abstain" }, "61", units)).toMatchObject({ passes: false, short: 1 });
  });
  it("steadier line-ups are as described", () => {
    expect(coalitionWith(["raam"])).toBe(MAJORITY + 1);
    expect(coalitionWith(["shas"])).toBe(MAJORITY - 1);
  });
});

describe("dates", () => {
  it("counts 145 days without Jewish holidays and eves to May 8, a Saturday", () => {
    // Purim and Independence Day are not left out: only the days of rest set by law and their eves (21, 22, 27 and 28 April).
    const out = new Set(["14 Nisan", "15 Nisan", "20 Nisan", "21 Nisan"]);
    let day = g.sworn;
    for (let n = 0; n < 145; ) { day = addDays(day, 1); const [d, m] = hebrew.format(new Date(day)).split(" "); if (!out.has(`${d} ${m}`)) n++; }
    expect(day).toBe("2027-05-08");
    expect(new Date(day).getUTCDay()).toBe(6);
    expect(budgetDeadline).toBe(addDays(day, 1));
    expect(addDays(g.sworn, 145)).toBe("2027-05-04");
  });
  it("puts the election on the last Tuesday within 90 days", () => {
    expect(dissolvedOn).toBe("2027-05-10");
    expect(budgetElection).toBe("2027-08-03");
  });
  it("finds the regular election: first Tuesday of Heshvan after a leap year", () => {
    expect(new Date(REGULAR_ELECTION).getUTCDay()).toBe(2);
    const [day, month, year] = hebrew.format(new Date(REGULAR_ELECTION)).split(" ");
    expect(month).toBe("Heshvan"); expect(Number(day)).toBeLessThanOrEqual(7);
    expect((7 * (Number(year) - 1) + 1) % 19).toBeLessThan(7);
  });
  it("places every lane step, in order", () => {
    for (const l of endings.lanes) { const d = l.steps.map((s) => placedStep(s).date); expect([...d].sort()).toEqual(d); }
    expect(endings.lanes.find((l) => l.id === "utj")!.steps.map((s) => placedStep(s).date)).toEqual(["2027-03-24", "2027-04-07", "2027-04-23"]);
  });
});

it("routes resolve and every source is https", () => {
  expect(endings.electionId).toBe(g.electionId);
  expect(new Set(endings.routes.flatMap((r) => r.exitId ?? []))).toEqual(new Set(g.exits.map((e) => e.id)));
  const sources = [...endings.path.sources, ...endings.routes.flatMap((r) => fullRoute(r).sources), ...endings.lanesSources, ...endings.deadline.sources, ...endings.steadier.flatMap((s) => s.sources), ...Object.values(pledgeOutcomes).flatMap((o) => o.sources)];
  for (const s of sources) { expect(new URL(s.url).protocol).toBe("https:"); if (!s.name.startsWith("Basic Law")) expect(s.date, s.url).toBeTruthy(); }
  expect(JSON.stringify(endings) + JSON.stringify(pledgeOutcomes)).not.toMatch(/Lieberman|ultra-Orthodox|caretaker|\blikely\b|probab|\bodds\b/);
});

describe("the sitting house in the Coalition Builder", () => {
  const cabinet = new Set(sittingCabinet);
  it("reads as the real government", () => {
    expect(arrangement(cabinet, sittingRoles, sittingParties, sittingPoll)).toMatchObject({ cabinet: 54, yes: 62, no: 47, abstain: 11, complete: true, outcome: "passes" });
  });
  it("fires the pledges this government broke, and each has a recorded outcome", () => {
    const ids = arrangementWarnings(cabinet, sittingRoles, sittingParties, sittingRules).map((w) => w.id);
    expect(ids).toEqual(["byachad-zionist-only", "lieberman-no-arab-no-haredi", "dem-no-haredi", "utj-yeshiva-status-law"]);
    for (const id of ids) expect(pledgeOutcomes[id].status).toBe("dropped");
  });
  it("records outcomes only for known rules, and never calls a pledge kept while the government breaks it", () => {
    const fired = new Set(arrangementWarnings(cabinet, sittingRoles, sittingParties, sittingRules).map((w) => w.id));
    for (const [id, o] of Object.entries(pledgeOutcomes)) { expect(pledgeRules.some((r) => r.id === id), id).toBe(true); if (o.status === "kept") expect(fired.has(id), id).toBe(false); }
  });
  it("holds Bennett, not Yesh Atid, to what Bennett said himself", () => {
    const with_ = (id: string) => arrangementWarnings(new Set([id, "likud"]), {}, sittingParties, sittingRules).map((w) => w.id);
    expect(with_("bennett")).toContain("byachad-no-netanyahu");
    expect(with_("yesh-atid")).not.toContain("byachad-no-netanyahu");
  });
});

describe("the path of ways it could end", () => {
  it("fills every date it prints, and draws the service law only while it is pending", () => {
    const used = JSON.stringify(endings.path).match(/\{\w+\}/g)!.map((x) => x.slice(1, -1));
    for (const u of used) expect(Object.keys(pathDates)).toContain(u);
    expect(pathDates.budget).toBe(budgetDeadline);
    expect(lawPassed).toBe(g.dates.find((d) => (d as { id?: string }).id === "service-law")!.status === "done");
    expect(pathDates.committee < pathDates.law && pathDates.law < pathDates.budget).toBe(true);
  });
});

describe("the dates on the home page and the deadline page", () => {
  it("are the three that could end the government, in order", () => {
    expect(watched.map((w) => w.id)).toEqual(["raam", "service-law", "budget"]);
    const dates = watched.map((w) => w.step.date);
    expect(dates).toEqual([...dates].sort());
  });
  it("say no more than the vote counts and the agreement allow", () => {
    // Ra'am abstaining, everyone else as in December: the budget is lost.
    expect(count("no-raam").passes).toBe(false);
    expect(utjFree).toBe(addDays(pathDates.law, 14));
    expect([utjFree, utjReleased]).toEqual(["2027-03-24", "2027-04-23"]);
    expect(watched[2].step.date).toBe(budgetDeadline);
  });
});
