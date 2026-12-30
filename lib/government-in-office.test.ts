import { describe, expect, it } from "vitest";
import election from "../data/election.json";
import parties from "../data/parties.json";
import { governmentInOffice as g, seatsOf, shortOfMajority, stepState } from "./government-in-office";
import { addDays } from "./formation";

const sources = [g.vote.source, ...g.factionsSources, ...g.tensions.flatMap((t) => t.sources), ...g.exits.flatMap((e) => e.sources), ...g.dates.map((d) => d.source), ...g.promises.map((p) => p.source)];
const text = JSON.stringify(g);

describe("government in office", () => {
  it("fills the house and matches the confidence vote", () => {
    expect(g.factions.reduce((n, f) => n + f.seats, 0)).toBe(120);
    expect(g.vote.for + g.vote.against + g.vote.abstained + g.vote.absent).toBe(120);
    expect(seatsOf("coalition")).toBe(54);
    expect(shortOfMajority()).toBe(7);
    // 54 less four dissenters, plus Ra'am; the opposition less the absent member, plus the same four.
    expect(seatsOf("coalition") - 4 + seatsOf("support")).toBe(g.vote.for);
    expect(seatsOf("opposition") - g.vote.absent + 4).toBe(g.vote.against);
    expect(seatsOf("abstained")).toBe(g.vote.abstained);
  });
  it("belongs to the current edition and links only known parties", () => {
    expect(g.electionId).toBe(election.id);
    const ids = new Set(parties.parties.map((p) => p.id));
    for (const f of g.factions) if (f.partyId) expect(ids.has(f.partyId), f.id).toBe(true);
  });
  it("dates run in order, and the agreement's day counts start at the swearing-in", () => {
    const dates = g.dates.map((d) => d.date);
    expect([...dates].sort()).toEqual(dates);
    const day = (title: string) => g.dates.find((d) => d.title === title)!.date;
    expect(day("Settlement administration to be abolished")).toBe(addDays(g.sworn, 30));
    expect(day("Plan on crime in Arab communities due")).toBe(addDays(g.sworn, 60));
    expect(day("Basic Law: Service due")).toBe(addDays(g.sworn, 90));
    expect(day("Draft bill due for its first vote")).toBe(addDays(g.sworn, 120));
  });
  it("never assumes a passed date was met", () => {
    const next = g.dates.find((d) => d.status === "ahead")!;
    expect(stepState(next, next.date)).toBe("ahead");
    expect(stepState(next, addDays(next.date, 1))).toBe("passed");
  });
  it("sources are https, dated unless they are laws, and never Wikipedia", () => {
    for (const s of sources) {
      const u = new URL(s.url);
      expect(u.protocol).toBe("https:");
      expect(u.hostname).not.toMatch(/wikipedia\.org$/);
      if (!s.name.startsWith("Basic Law")) expect(s.date, s.url).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
  it("uses the house terms", () => expect(text).not.toMatch(/Lieberman|ultra-Orthodox (?!military)|Judea and Samaria|caretaker/));
});
