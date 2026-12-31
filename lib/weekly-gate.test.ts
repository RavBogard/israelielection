import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { figures, holds, load } from "../scripts/weekly-gate.mjs";
import type { Weekly } from "./weekly";

const [record, people] = load() as [Record<string, unknown> & { checked: string }, unknown];
const says = (text: string, host = "a.example", extra = {}) => ({ name: host, date: "2026-12-29", url: `https://www.${host}/x`, read: "2026-12-31", says: text, ...extra });
const good: Weekly = {
  date: "2026-12-31", from: "2026-12-27", to: "2026-12-30", approved: null, checked: "2026-12-31", title: "Two votes and 31 officers", lede: "A week in which 38 were not enough.",
  seats: [{ vote: 46978, title: "A second try", text: "The motion gets 38 votes. It needed 61. A second one that evening got 36.", counts: [{ vote: 46976, side: "for", n: 36 }] }],
  sections: [{ heading: "What happened", items: [{ text: "On December 27, police said 31 officers were hurt and about 1,000 people came.", sources: [says("Thirty-one police officers were injured in the protest"), says("The crowd of 1,000 people filled the square", "b.example")] }] }],
  next: { date: "2027-01-28", title: "A month runs out.", text: "It was given one month.", sources: [says("Abbas gave Eisenkot a month to decide"), says("A one-month deadline was reported", "b.example")] }, question: "What should happen?",
};
const why = (change: (w: Weekly) => void) => { const w = structuredClone(good); change(w); return holds(w, record, people).join("\n"); };
const first = (w: Weekly) => w.sections[0].items[0];
// The record holds the second motion's own id; find it so that the sample follows the record.
const second = (record.votes as { id: string; at: string; for: number[] }[]).find((v) => v.at >= "2026-12-28" && v.at < "2026-12-30" && v.for.length === 36)!;
good.seats![0].counts![0].vote = Number(second.id);

describe("the check on an automatic edition", () => {
  it("lets a sound one through", () => { expect(why(() => {})).toBe(""); });
  it.each<[string, (w: Weekly) => void, RegExp]>([
    ["a wrong vote count", (w) => { w.seats![0].text = "The motion gets 39 votes."; }, /39 is not a count/],
    ["a wrong party count", (w) => { w.seats![0].counts![0].n = 35; }, /should be 36/],
    ["a vote from another week", (w) => { w.seats![0].vote = 46858; }, /not in this week/],
    ["votes left out", (w) => { delete w.seats; }, /shows none/],
    ["one outlet only", (w) => { first(w).sources = [says("Thirty-one of 1,000 people were hurt"), says("Thirty-one of 1,000 people were hurt", "a.example")]; }, /two different outlets/],
    ["a figure no source gives", (w) => { first(w).text = "Police said 32 officers were hurt."; }, /32 is not in any/],
    ["a figure in words no source gives", (w) => { first(w).text = "Police said forty officers were hurt."; }, /40 is not in any/],
    ["no quotation", (w) => { delete first(w).sources![0].says; }, /needs the words/],
    ["a source not read again that day", (w) => { first(w).sources![0].read = "2026-12-29"; }, /not read again/],
    ["facts checked on another day", (w) => { w.checked = "2026-12-30"; }, /last checked/],
    ["a forecast", (w) => { w.lede = "The government will probably fall."; }, /forecast/],
    ["a title with a figure of its own", (w) => { w.title = "Ninety days"; }, /90 is nowhere/],
    ["a next date that has passed", (w) => { w.next!.date = "2026-12-29"; }, /after the week/],
    ["a next date from one report", (w) => { w.next!.sources.pop(); }, /next date: it needs two/],
  ])("holds back %s", (_, change, reason) => { expect(why(change)).toMatch(reason); });
  it("accepts one official record in place of two outlets", () => { expect(why((w) => { w.next!.sources = [says("The deadline is a month away, by law", "main.knesset.gov.il")]; })).toBe(""); });
  it("holds one back when the vote record is older than the week", () => { expect(holds(good, { ...record, checked: "2026-12-28" }, people).join()).toMatch(/last read/); });
  it("does not judge a published edition again by a later record", () => { expect(holds(good, { ...record, checked: "2027-03-01" }, { members: [] })).toEqual([]); });
  it("reads figures in digits and words", () => { expect([...figures("1,000 people, thirty-one hurt, 16 of twelve, 2.5 and one")]).toEqual([1000, 16, 2.5, 31, 12]); });
});

it("every automatic edition on file passes it", () => {
  for (const f of readdirSync("data/weekly").filter((x) => /^\d{4}-\d\d-\d\d\.json$/.test(x))) {
    const w = JSON.parse(readFileSync(`data/weekly/${f}`, "utf8")) as Weekly;
    if (!w.approved) expect(holds(w, record, people), f).toEqual([]);
  }
});
