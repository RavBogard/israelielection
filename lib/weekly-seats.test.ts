import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { hallData } from "./hall/build";
import { findMoment } from "./hall/moments";
import { votes } from "./knesset";
import { BOX } from "./seat-sides";
import { weeklyHtml, weeklyText, type Weekly } from "./weekly";
import { weekSteps, weekStop } from "./weekly-seats";

const w: Weekly = { date: "2027-01-03", from: "2026-12-27", to: "2027-01-02", approved: null, title: "A week", lede: "L.", sections: [], seats: votes.map((v) => ({ vote: v.id, title: "V", text: "T." })), next: { date: "2027-01-28", about: true, title: "A date.", text: "Why.", moment: "raam-decision", sources: [{ name: "X", url: "https://example.org" }] }, question: "Q?" };

describe("the week in 120 seats", () => {
  const { steps, colors } = weekSteps(w)!;
  it("seats 120 people in every vote on record, on the side the record gives", () => {
    expect(steps).toHaveLength(votes.length); expect(colors).toHaveLength(120);
    for (const s of steps) {
      const v = votes.find((x) => x.id === s.vote)!;
      expect(s.at, `${s.vote}`).toHaveLength(120);
      expect([s.count.for, s.count.against]).toEqual([v.for.length, v.against.length]);
      for (const g of s.key) expect(g.parties.reduce((n, p) => n + p.seats, 0)).toBe(s.count[g.side]);
    }
  });
  it("keeps every figure inside the picture, apart from its neighbors and clear of the numbers", () => {
    for (const s of steps) {
      for (const [side, x, y, size] of s.at) { expect(x - size / 2).toBeGreaterThanOrEqual(0); expect(x + size / 2).toBeLessThanOrEqual(BOX.w); expect(y + size / 2, `${s.vote}`).toBeLessThanOrEqual(BOX.h); if (side === "out") expect(y + size / 2).toBeLessThan(BOX.numbers - 24); }
      expect(new Set(s.at.map(([, x, y]) => `${x},${y}`)).size).toBe(120);
    }
  });
  it("gives the preview picture the same count", () => { const v = votes[0]; expect(weekStop(w, 0)!.seats!.filter((x) => x[3] === "f")).toHaveLength(v.for.length); });
  it("is told in words in the email, with the next date and the question", () => { for (const x of [weeklyHtml(w), weeklyText(w)]) for (const part of ["V. T", "January 28, 2027", "About ", "/seats/raam-decision", "Q?"]) expect(x).toContain(part); });
});

it("every edition on file keeps to its shape", () => {
  for (const f of readdirSync("data/weekly").filter((x) => /^\d{4}-\d\d-\d\d\.json$/.test(x))) {
    const e = JSON.parse(readFileSync(`data/weekly/${f}`, "utf8")) as Weekly;
    if (e.note || e.figure) continue;
    expect(weekSteps(e)?.steps ?? [], f).toHaveLength(e.seats?.length ?? 0);
    for (const s of e.seats ?? []) { const day = votes.find((v) => v.id === s.vote)!.at.slice(0, 10); expect(day >= e.from && day <= e.to, `${f}: ${s.vote}`).toBe(true); }
    expect(e.sections.flatMap((s) => s.items).length, f).toBeLessThanOrEqual(3);
    expect(e.next && e.question, f).toBeTruthy(); expect(e.next!.date > e.to).toBe(true); expect(e.next!.sources.length).toBeGreaterThan(0);
    if (e.next!.moment) expect(findMoment(hallData("en", e.date), e.next!.moment), f).toBeTruthy();
  }
});
