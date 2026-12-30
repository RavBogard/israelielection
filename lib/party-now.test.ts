import { describe, expect, it } from "vitest";
import { pledgeRules } from "./data";
import parties from "../data/parties.json";
import { governmentInOffice as g } from "./government-in-office";
import { campFactions, campSeats, opposition as o, OUTCOMES, partyNow, partyRoles } from "./party-now";
import { finalResult, votersOf } from "./final-result";
import { recent, withRecent, daysBetween, turningPoints } from "./timeline-26";
import timeline from "../data/timeline.json";
import type { Timeline } from "./timeline";

const roles = Object.entries(partyRoles.parties);
const sources = [
  ...roles.flatMap(([, r]) => [...r.sources, ...r.pledges.flatMap((p) => p.sources)]),
  ...o.camps.flatMap((c) => c.sources), ...o.votes.map((v) => v.source), ...o.math.sources, ...o.rifts.flatMap((r) => r.sources), ...o.posts.sources,
  ...recent.events.map((e) => e.source), recent.election.source, recent.election.outcomeSource, recent.government.source,
];
const own = (text: string) => text.replace(/“[^”]*”|https?:[^"]*|"rule":"[^"]*"/g, "");

describe("party roles", () => {
  it("covers every profiled party once, and every faction belongs to one of them or stands alone", () => {
    expect(Object.keys(partyRoles.parties).sort()).toEqual(parties.parties.map((p) => p.id).sort());
    expect(roles.reduce((n, [id]) => n + partyNow(id)!.seats, 0)).toBe(120);
  });
  it("matches seats named in the prose to the shared record", () => {
    expect(partyNow("yashar")).toMatchObject({ elected: 21, seats: 27 });
    expect(partyNow("byachad")).toMatchObject({ elected: 12, seats: 6 });
    expect(partyNow("rz")).toMatchObject({ elected: 6, seats: 6 });
    for (const [id, r] of roles) if (partyNow(id)!.seats === 0) { expect(r.pledges, id).toEqual([]); expect(finalResult.lists.find((l) => l.id === id)?.seats ?? 0).toBe(0); }
  });
  it("gives every pledge a speaker, an outcome and evidence", () => {
    for (const [id, r] of roles) for (const p of r.pledges) {
      expect(OUTCOMES).toContain(p.outcome);
      expect(p.said.length, id).toBeGreaterThan(5);
      expect(p.sources.length, p.text).toBeGreaterThan(0);
    }
  });
});

describe("pledges the Coalition Builder also records", () => {
  it("name a real rule, each once", () => {
    const ids = roles.flatMap(([, r]) => r.pledges.flatMap((p) => p.rule ?? []));
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(pledgeRules.map((r) => r.id)).toContain(id);
    for (const [, r] of roles) for (const p of r.pledges) if (p.rule) { expect(p.short, p.rule).toBeTruthy(); expect(["dropped", "kept"], p.rule).toContain(p.outcome); }
  });
});

describe("opposition", () => {
  it("counts everyone outside the coalition once", () => {
    const ids = o.camps.flatMap((c) => campFactions(c).map((f) => f.id));
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(ids)).toEqual(new Set(g.factions.filter((f) => f.role !== "coalition").map((f) => f.id)));
    expect(campSeats(o.camps[0])).toBe(o.math.parts[0].seats);
  });
  it("adds up to the vote on the government, plus the absent member", () => {
    expect(o.math.parts.reduce((n, p) => n + p.seats, 0)).toBe(g.vote.against + g.vote.absent);
  });
  it("records every camp on every vote", () => {
    for (const v of o.votes) expect(Object.keys(v.cells).sort()).toEqual(o.camps.map((c) => c.id).sort());
  });
});

describe("the timeline since the vote", () => {
  const merged = withRecent(timeline as Timeline);
  it("runs in date order, with nothing still expected", () => {
    const dates = merged.events.map((e) => e.date);
    expect([...dates].sort()).toEqual(dates);
    expect(merged.events.some((e) => e.expected)).toBe(false);
    expect(dates.at(-1)! <= merged.checked).toBe(true);
    for (const e of recent.events) { expect(e.title.length).toBeLessThanOrEqual(60); expect(e.text.length).toBeLessThanOrEqual(280); }
  });
  it("closes the count and hands over the premiership on the day the government was sworn in", () => {
    expect(merged.elections).toHaveLength(timeline.elections.length);
    expect(merged.elections.at(-1)).toMatchObject({ knesset: 26, first: { seats: 27 }, second: { seats: 21 } });
    expect(merged.elections.at(-1)!.status).toBeUndefined();
    expect(merged.elections.at(-1)!.turnout).toBeCloseTo((votersOf() / finalResult.eligible) * 100, 1);
    expect(merged.governments.at(-2)!.to).toBe(g.sworn);
    expect(merged.governments.at(-1)).toMatchObject({ pm: g.pm, from: g.sworn, to: "" });
  });
  it("has stages that meet, and a few turning points for the long track", () => {
    recent.phases.slice(1).forEach((p, i) => expect(p.from).toBe(recent.phases[i].to));
    expect(daysBetween("2026-10-27", g.sworn)).toBe(44);
    expect(turningPoints().events.length).toBeLessThan(6);
  });
});

describe("house rules", () => {
  it("cites dated https sources, never Wikipedia", () => {
    for (const s of sources) {
      const u = new URL(s.url);
      expect(u.protocol).toBe("https:");
      expect(u.hostname).not.toMatch(/wikipedia\.org$/);
      if (!/^Basic Law|^Israel Democracy Institute/.test(s.name)) expect(s.date, s.url).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
  it("uses the house terms", () => {
    expect(own(JSON.stringify([partyRoles, o, recent]))).not.toMatch(/Lieberman|ultra-Orthodox|Judea and Samaria|draft[- ]dodg|reportedly|judicial reform/i);
  });
});
