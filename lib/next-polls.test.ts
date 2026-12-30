import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import pollSources from "@/data/poll-sources.json";
import { parties } from "./data";
import { finalResult } from "./final-result";
import { beforeSplit, coalitionFinding, coalitionIn, countFinding, fieldworkEnd, LISTS, nextPolls, nextPollsData, rolesIn, widestGap, type NextPoll } from "./next-polls";
import { importFromWikitext } from "./pollimport";
import { pollTotal } from "./polls";
import { validatePolls } from "./validate";
import { parseTable, pollTables } from "./wikipolls";

const ids = new Set([...parties.map((p) => p.id), "yesh-atid"]);
const poll = (id: string) => nextPolls.find((p) => p.id === id)!;

describe("polls since the election", () => {
  it("holds only polls taken after October 27, each with a source and every seat accounted for", () => {
    for (const p of nextPolls) {
      expect(fieldworkEnd(p) > finalResult.election, p.id).toBe(true);
      expect(p.kind).toBeUndefined();
      expect(p.url ?? p.sources?.[0]?.url, p.id).toMatch(/^https:\/\//);
      expect(pollTotal(p) + (p.unallocated ?? 0), p.id).toBe(120);
      expect(rolesIn(p).spare, p.id).toBe(p.unallocated ?? 0);
      for (const id of Object.keys(p.results)) expect(LISTS.some((l) => l.id === id), `${p.id} ${id}`).toBe(true);
    }
    for (const o of nextPollsData.opinion) expect(o.satisfied + o.dissatisfied).toBeLessThanOrEqual(100);
  });

  it("passes the validator, but for DRI, which a person entered with its published error noted", () => {
    const { config } = nextPollsData;
    const flagged = nextPolls.map((p) => [p.id, validatePolls([p], [], config, ids, "2026-12-30").map((x) => x.rule)]).filter(([, r]) => r.length);
    expect(flagged.filter(([id]) => id === "dri-2026-12-09")).toEqual([["dri-2026-12-09", ["pollster", "sum"]]]);
    expect(poll("dri-2026-12-09").note).toContain("118");
  });

  it("covers the whole Knesset as it sits now, and the seats won", () => {
    expect(LISTS.reduce((n, l) => n + l.now, 0)).toBe(120);
    expect(LISTS.reduce((n, l) => n + (l.won ?? 0), 0)).toBe(120);
  });

  it("totals the coalition only where the poll separates it", () => {
    expect(coalitionIn(poll("amit-segal-2026-12-09"))).toBe(50);
    expect(coalitionIn(poll("dri-2026-12-09"))).toBe(31);
    expect(beforeSplit(poll("i24news-2026-11-03"))).toBe(true);
    expect(coalitionIn(poll("i24news-2026-11-03"))).toBeNull();
    expect(rolesIn(poll("i24news-2026-11-03"))).toMatchObject({ joint: 12, bennett: 0, opposition: 47 });
  });

  it("states what the polls show, whichever way they point", () => {
    const three = ["amit-segal-2026-12-09", "dri-2026-12-09", "i24news-2026-11-03"].map(poll);
    expect(countFinding(three)).toBe("Three seat polls have come out since the October 27 election, and none was taken since the government was sworn in on December 10.");
    expect(widestGap(three)).toMatchObject({ list: { id: "yashar" }, seats: [24, 11] });
    expect(widestGap([three[0], three[2]])).toBeNull();
    expect(coalitionFinding(three)).toBe("Both polls that can be compared put the coalition parties below the 54 seats they hold: 50 and 31");
    const up: NextPoll = { ...three[0], published: "2027-01-05", fieldwork: "Jan 3–4, 2027", results: { ...three[0].results, yashar: { seats: 34 } } };
    expect(coalitionFinding([up])).toContain("above the 54");
    expect(coalitionFinding([up, three[0]])).toContain("give them 60 and 50");
    expect(countFinding([up, ...three])).toContain("one of them taken since");
  });
});

describe("the importer on the next election's page", () => {
  // The campaign table's own markup, with the columns the next election's page adds and no yearly headings.
  const row = (date: string, publisher: string, day: string, seats: string[]) => `|-\n|{{Opdrts||${date}}}\n|Kantar\n|[[${publisher}]]<ref>{{cite web |title=Poll |date=${day} |url=https://example.org/poll}}</ref>\n|{{n/a}}\n|${seats.join("\n|")}`;
  const heads = ["Likud", "Yashar (political party)", "Joint List", "The Democrats (Israel)", "Yisrael Beiteinu", "Ra'am", "Religious Zionist Party", "Otzma Yehudit", "United Torah Judaism", "Shas", "Yesh Atid", "Bennett 2026"];
  const page = (rows: string, extra: string[] = []) => `Intro\n{| class="infobox"\n| x\n|}\n== Opinion polls ==\n{| class="wikitable"\n! Fieldwork<br />date\n! Polling firm\n! Publisher\n! Sample<br />size\n${[...heads, ...extra].map((h) => `! [[${h}]]`).join("\n")}\n${rows}\n|}\n`;
  const kantar = row("8|Dec|2026", "Amit Segal", "9 December 2026", ["31", "24", "10", "10", "10", "9", "8", "7", "6", "5", "{{small|(2.9%)}}", "{{n/a}}"]);
  const later = row("5|Jan|2027", "Channel 12 (Israel)", "6 January 2027", ["30", "23", "10", "10", "9", "9", "7", "7", "6", "5", "4", "{{small|(1.2%)}}"]);
  const result = row("27|Oct|2026", "Election results", "27 October 2026", ["27", "21", "11", "8", "7", "8", "6", "7", "7", "6", "{{n/a}}", "12"]);
  const read = (text: string) => importFromWikitext(text, "test", pollSources.next, nextPollsData, ids, "2027-01-10", "2027-01-10T00:00:00Z", pollTables(text));

  it("finds the table by its columns, without section headings", () => {
    expect(pollTables(page(kantar))).toHaveLength(1);
    expect(parseTable(pollTables(page(kantar))[0]).polls).toHaveLength(1);
    expect(pollTables("no table here")).toEqual([]);
  });

  it("takes a new poll, and leaves the result row and the poll we hold", () => {
    const r = read(page([later, kantar, result].join("\n")));
    expect(r.blockers).toEqual([]);
    expect(r.review).toEqual([]);
    expect(r.accepted.map((p) => p.id)).toEqual(["channel-12-2027-01-06"]);
    expect(r.accepted[0].results["yesh-atid"]).toEqual({ seats: 4 });
  });

  it("knows B'Yachad under the name the page uses for it", () => {
    // The live page's column on 2026-12-30 (revision 1394051190).
    expect(pollSources.next.headerMap["B'Yachad"]).toBe("byachad");
  });

  it("stops at a party column it does not know", () => {
    const r = read(page(later + "\n|4", ["A New Party"]));
    expect(r.accepted).toEqual([]);
    expect(r.blockers[0]).toContain("A New Party");
  });

  it("runs on its own schedule and never touches the campaign's file", () => {
    const yml = readFileSync(".github/workflows/next-polls.yml", "utf8");
    expect(yml).toMatch(/schedule:/);
    expect(yml).toContain("update-polls.mts --next");
    expect(yml).not.toMatch(/data\/polls\.json(?! stays frozen)/);
  });
});
