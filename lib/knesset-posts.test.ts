import { describe, expect, it } from "vitest";
import { cabinet, deputyIds, findMember, memberPath, ministerIds, nameIn, personOf, slugOf } from "./knesset-people";
import { COMMITTEES, MINISTRIES } from "./i18n/knesset-posts";
import { governmentInOffice as g } from "./government-in-office";
import { members, sitting } from "./knesset";
import { posts, type KnessetPosts } from "./knesset-posts";
import { readPosts } from "./knesset-posts-feed";

// The daily job runs this file on what it has just read, so nothing here may depend on who holds a post today.
describe("offices and committee seats", () => {
  it("names one prime minister, the one in the government record", () => {
    expect(posts.offices.filter((o) => o.role === "pm").map((o) => personOf(o.person).name)).toEqual([g.pm]);
  });
  it("gives seats and Knesset posts to sitting members only, one each per committee", () => {
    const ids = new Set(sitting.map((m) => m.id));
    for (const s of [...posts.seats, ...posts.house]) expect(ids.has(s.member), String(s.member)).toBe(true);
    expect(new Set(posts.seats.map((s) => `${s.committee}:${s.member}`)).size).toBe(posts.seats.length);
  });
  it("lists every minister and deputy in the cabinet table", () => {
    const rows = cabinet();
    expect(new Set(rows.flatMap((r) => r.ministers.map((m) => m.person.id)))).toEqual(ministerIds());
    expect(new Set(rows.flatMap((r) => r.deputies.map((m) => m.id)))).toEqual(deputyIds());
    expect(rows.every((r) => r.ministers.length > 0)).toBe(true);
  });
});

describe("member pages", () => {
  it("gives everyone who has sat in this Knesset one address, found by name or by id", () => {
    expect(new Set(members.map(slugOf)).size).toBe(members.length);
    for (const m of members) { expect(slugOf(m)).toMatch(/^[a-z0-9-]+$/); expect(findMember(slugOf(m))).toBe(m); expect(findMember(String(m.id))).toBe(m); }
    expect(findMember("nobody")).toBeUndefined();
    const newcomer = { ...members[0], id: 99999, name: "גל חדש", he: "גל חדש" };
    expect(memberPath(newcomer)).toBe("/parliament/99999");
    expect(slugOf({ ...newcomer, name: "Gideon Sa'ar" })).toBe("gideon-saar");
    expect(nameIn(newcomer, "he")).toEqual({ text: "גל חדש" });
  });
});

describe("the feed", () => {
  const OFFICE = { pm: 45, actingPm: 51, alternatePm: 73, deputyPm: 50, minister: 39, deputy: 40 }, HOUSE = { speaker: 122, deputySpeaker: 70, oppositionLeader: 131, coalitionChair: 30, factionChair: 48 };
  const SEAT = { chair: 41, member: 42, substitute: 67, observer: 663 }, TYPE = { main: "ועדה ראשית", special: "ועדה מיוחדת", joint: "ועדה משותפת", sub: "ועדת משנה" };
  const at = (d: string) => `${d}T00:00:00+02:00`;
  function feed(edit: (r: Record<string, unknown>[]) => void = () => {}): typeof fetch {
    const rows: Record<string, unknown>[] = [
      { PersonID: 965, PositionID: 45, GovernmentNum: posts.government - 1, GovMinistryID: 1, GovMinistryName: "x", DutyDesc: "x", StartDate: at("2026-11-10") },
      ...posts.offices.map((o) => ({ PersonID: o.person, PositionID: OFFICE[o.role], GovernmentNum: posts.government, GovMinistryID: o.ministry, GovMinistryName: posts.ministries.find((m) => m.id === o.ministry)!.he, DutyDesc: o.title, StartDate: at(o.from) })),
      ...posts.house.map((h) => ({ PersonID: h.member, PositionID: HOUSE[h.role], StartDate: at(h.from) })),
      ...posts.seats.map((s) => ({ PersonID: s.member, PositionID: SEAT[s.role], CommitteeID: s.committee, StartDate: at(s.from) })),
      { PersonID: posts.seats[0].member, PositionID: 43, StartDate: at("2026-11-10") },
    ];
    edit(rows);
    const committees = posts.committees.map((c) => ({ Id: c.id, Name: c.he, CommitteeTypeDesc: TYPE[c.kind], ParentCommitteeID: c.parent, FinishDate: null }));
    return (async (input: string) => {
      const url = new URL(input), skip = Number(url.searchParams.get("$skip"));
      const list = url.pathname.endsWith("KNS_Committee") ? committees : url.pathname.endsWith("KNS_Person") ? [{ FirstName: "גל", LastName: "חדש" }] : rows;
      return Response.json({ "@odata.count": list.length, value: list.slice(skip, skip + 100) });
    }) as typeof fetch;
  }
  it("reproduces the saved file, without the last government", async () => {
    expect(await readPosts(posts, members, 26, feed())).toEqual(posts);
  });
  it("counts a chair who is also listed as a member once, and drops the seats of someone who has left", async () => {
    const chair = posts.seats.find((s) => s.role === "chair")!, gone = posts.seats.find((s) => s.role === "member")!;
    const next = await readPosts(posts, members.map((m) => (m.id === gone.member ? { ...m, to: "2027-01-04" } : m)), 26, feed((r) => r.push({ PersonID: chair.member, PositionID: 42, CommitteeID: chair.committee, StartDate: at("2027-01-01") })));
    expect(next.seats.filter((s) => s.member === chair.member && s.committee === chair.committee)).toEqual([chair]);
    expect(next.seats.some((s) => s.member === gone.member)).toBe(false);
  });
  it("names a minister from outside the Knesset, and refuses half an answer or an unknown position", async () => {
    const next: KnessetPosts = await readPosts(posts, members, 26, feed((r) => r.push({ ...r[2], PersonID: 99999 })));
    expect(next.people.at(-1)).toEqual({ id: 99999, name: "גל חדש", he: "גל חדש", faction: null });
    await expect(readPosts(posts, members, 26, feed((r) => { r.splice(r.findIndex((x) => x.PositionID === 45 && x.GovernmentNum === posts.government), 1); }))).rejects.toThrow("prime minister");
    await expect(readPosts(posts, members, 26, feed((r) => r.push({ PersonID: 965, PositionID: 777 })))).rejects.toThrow("777");
  });
});

it("words in English every ministry and committee of the first check", () => {
  for (const m of posts.ministries) if (m.id <= 1507) expect(MINISTRIES[m.id], m.he).toBeTruthy();
  for (const c of posts.committees) if (c.id <= 4325) expect(COMMITTEES[c.id], c.he).toBeTruthy();
});
