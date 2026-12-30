import { posts } from "./knesset-posts";
import { describe, expect, it } from "vitest";
import election from "../data/election.json";
import { ISSUES } from "./articles";
import { agreements as a, budgetDeadline, clausesFor, docOf, GRADES, ladderSteps, promises, promiseState, SIGNED, signedClauses } from "./coalition-agreements";
import { governmentInOffice as g } from "./government-in-office";

const refs = [...a.clauses.flatMap((c) => c.refs), ...a.commitments.flatMap((c) => c.refs), ...a.conflicts.flatMap((c) => [c.a.ref, c.b.ref]), ...a.ladder.refs];
const unique = (xs: string[]) => expect(new Set(xs).size).toBe(xs.length);

describe("coalition agreements", () => {
  it("belongs to the sworn-in government, and every reference names a document", () => {
    expect(a.electionId).toBe(election.id);
    for (const r of refs) { expect(docOf(r.doc), r.doc).toBeDefined(); expect(r.n).toMatch(/^\d/); }
    unique(a.clauses.map((c) => c.id)); unique(promises.map((p) => p.id));
  });
  it("takes shared promises from the government record and never repeats one", () => {
    // resolve() throws on an unknown step; a promise with its own date must not duplicate the government record's title.
    const titles = new Set(g.dates.map((d) => d.title));
    for (const c of a.commitments) if (!c.step) expect(titles.has(c.title!), c.id).toBe(false);
    for (const d of g.dates.filter((x) => x.basis === "agreement")) expect(a.commitments.some((c) => c.step === d.title), d.title).toBe(true);
  });
  it("counts the agreements' days from the swearing-in", () => {
    const on = (id: string) => promises.find((p) => p.id === id)!.date;
    expect(on("constitution")).toBe("2026-12-31");
    expect(on("budget")).toBe("2027-05-04");
    expect(on("draft-final")).toBe("2027-06-08");
    expect(on("budget") < budgetDeadline()).toBe(true);
  });
  it("runs UTJ's penalty clock from the Basic Law deadline, ending before the budget deadline", () => {
    expect(ladderSteps().map((s) => s.date)).toEqual(["2027-03-10", "2027-03-24", "2027-04-07", "2027-04-23"]);
    expect(budgetDeadline()).toBe("2027-05-09"); // the page says the steps end 16 days before it
  });
  it("never assumes a passed date was met", () => {
    expect(promiseState({ grade: "none", date: "2027-01-09" }, "2027-01-09", "2026-12-30")).toBe("none");
    expect(promiseState({ grade: "none", date: "2027-01-09" }, "2027-01-10", "2026-12-30")).toBe("passed");
    expect(promiseState({ grade: "begun", date: "2027-01-09" }, "2027-01-10", "2026-12-30")).toBe("passed");
    expect(promiseState({ grade: "done", date: "2027-01-09" }, "2027-01-10", "2026-12-30")).toBe("done");
  });
  it("grades every promise by the printed rules, and agrees with the government record", () => {
    expect(Object.keys(a.grades)).toEqual([...GRADES]);
    for (const p of promises) {
      expect(GRADES, p.id).toContain(p.grade);
      if (p.date < a.checked) expect(["done", "partly", "missed"], p.id).toContain(p.grade); // a date gone by must be settled at each check
      if (p.date > a.checked) expect(p.grade, p.id).not.toBe("missed");
    }
    const allowed = { done: ["done", "partly"], missed: ["missed"], ahead: ["begun", "none", "partly"] };
    for (const c of a.commitments) if (c.step) expect(allowed[g.dates.find((d) => d.title === c.step)!.status], c.id).toContain(c.grade);
  });
  it("covers every issue page and every topic", () => {
    for (const i of ISSUES) expect(clausesFor(i).length, i).toBeGreaterThan(0);
    for (const t of a.topics) expect(a.clauses.some((c) => c.topic === t.id), t.id).toBe(true);
    for (const c of a.clauses) expect(a.topics.some((t) => t.id === c.topic), c.id).toBe(true);
  });
  it("a promise graded above not begun, or missed, carries a source; sources are https and dated", () => {
    for (const p of promises) if (p.grade !== "none") expect(p.sources.length, p.id).toBeGreaterThan(0);
    for (const s of [...promises.flatMap((p) => p.sources), ...a.clauses.flatMap((c) => c.sources), a.conflictsSource]) {
      expect(s.url).toMatch(/^https:\/\//); expect(s.url).not.toMatch(/wikipedia/); expect(s.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });
  it("tells readers what it rests on", () => { expect(a.basis).toMatch(/machine translation/); expect(a.basis).toMatch(/annexes on the military draft are missing/); });
  it("uses the house terms", () => expect(JSON.stringify(a)).not.toMatch(/Lieberman|ultra-Orthodox|Judea and Samaria|judicial reform/i));
});

describe("what each governing list signed", () => {
  it("keeps a list to the agreements it signed, and leaves out what came after the signing", () => {
    for (const [party, docs] of Object.entries(SIGNED)) for (const issue of ISSUES) for (const c of signedClauses(party, issue)) {
      expect(c.refs.every((r) => docs.includes(r.doc))).toBe(true);
      expect(c.id).not.toBe("service-cabinet");
    }
    // UTJ did not sign the main agreement, which alone carries the inquiry.
    expect(signedClauses("utj", "war-hostages")).toEqual([]);
    expect(signedClauses("dem", "war-hostages").map((c) => c.id)).toContain("inquiry");
  });
  it("covers the governing lists of the government in office", () => {
    expect(Object.keys(SIGNED).sort()).toEqual([...new Set(g.factions.filter((f) => f.role === "coalition").map((f) => f.partyId ?? f.id))].sort());
  });
  it("places promises only with ministries that exist", () => {
    for (const p of promises.filter((x) => x.ministry)) expect(posts.ministries.map((m) => m.id), p.id).toContain(p.ministry);
  });
});
