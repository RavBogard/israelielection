import { describe, expect, it } from "vitest";
import { governmentInOffice as g } from "./government-in-office";
import { brokeRanks, CASTS, contested, couldVote, memberById, members, OPENED, partyLine, recordOf, sitting, votes, type Member, type PlenumVote } from "./knesset";
import { KNESSET_TEXT } from "./i18n/knesset";
import { LANGS } from "./i18n";

const vote = (id: number) => votes.find((v) => v.id === id)!;

describe("Knesset members", () => {
  it("has 120 sitting members whose factions match the government record", () => {
    expect(sitting).toHaveLength(120);
    expect(new Set(members.map((m) => m.id)).size).toBe(members.length);
    for (const f of g.factions) expect([f.id, sitting.filter((m) => m.faction === f.id).length]).toEqual([f.id, f.seats]);
  });
  it("ties each replacement to the member they followed", () => {
    for (const m of members) if (m.replaced) expect([null, m.from]).toContain(memberById(m.replaced)?.to);
  });
});

describe("Knesset votes", () => {
  it("records each member once per vote, and only while they held a seat", () => {
    for (const v of votes) {
      const ids = CASTS.flatMap((c) => v[c]);
      expect(new Set(ids).size).toBe(ids.length);
      for (const id of ids) {
        const m = memberById(id);
        expect(m, `${v.id}: ${id}`).toBeDefined();
        expect(m!.from <= v.at.slice(0, 10) && (!m!.to || m!.to >= v.at.slice(0, 10))).toBe(true);
      }
    }
  });
  it("matches the totals the press reported", () => {
    const n = (id: number) => { const v = vote(id); return [v.for.length, v.against.length, v.abstained.length]; };
    expect(n(46858)).toEqual([g.vote.for, g.vote.against, g.vote.abstained]);
    expect(n(46914)).toEqual([59, 40, 0]);
    expect(n(46956)).toEqual([58, 42, 0]);
    expect(n(46959)).toEqual([40, 0, 1]);
    expect(n(46958)).toEqual([41, 0, 1]);
  });
  it("finds the four who voted against the government", () => {
    expect(members.filter((m) => brokeRanks(vote(46858), m)).map((m) => m.name).sort()).toEqual(["Elyakim Stark", "Elyasaf Peretz", "Meir Porush", "Sharon Sharabi"]);
  });
  it("sets no party line on a tie or a single voter, and never counts an abstention as breaking ranks", () => {
    const m = (id: number): Member => ({ id, name: "", he: "", faction: "x", officialFaction: 1, from: "2026-11-10", to: null });
    const all = [m(1), m(2), m(3), m(4)], v: PlenumVote = { id: 1, at: "2026-12-20T10:00", title: "", kind: "other", for: [1], against: [2], abstained: [3], present: [] };
    expect(partyLine(v, "x", all)).toBeNull();
    expect(partyLine({ ...v, against: [] }, "x", all)).toBeNull();
    const split = { ...v, for: [1, 2], against: [4] };
    expect(all.map((x) => brokeRanks(split, x, all))).toEqual([false, false, false, true]);
  });
  it("does not hold a newcomer to votes from before they arrived", () => {
    const newcomers = members.filter((m) => m.from > OPENED);
    expect(newcomers.length).toBeGreaterThan(0);
    for (const m of newcomers) {
      const before = votes.filter((v) => v.at.slice(0, 10) < m.from);
      expect(before.length, m.name).toBeGreaterThan(0);
      expect(recordOf(m, before).possible, m.name).toBe(0);
      expect(couldVote({ ...votes[0], id: 0, at: "2099-01-01T12:00", for: [], against: [], abstained: [], present: [] }, m), m.name).toBe(!m.to);
    }
    expect(contested().length).toBeGreaterThan(0);
  });
});

it("titles every hand-checked vote in every edition", () => {
  for (const l of LANGS) for (const v of votes) if (v.id <= 46970) expect(KNESSET_TEXT[l].votes[v.id], `${l} ${v.id}`).toBeTruthy();
});
