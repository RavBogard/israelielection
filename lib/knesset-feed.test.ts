import { describe, expect, it } from "vitest";
import { isDetail, kindOf, readMembers, readVotes } from "./knesset-feed";
import { members, votes } from "./knesset";

const CODE = { present: 6, for: 7, against: 8, abstained: 9 } as const;
/** A stand-in for the feed, built from the saved files, in pages of 100 like the real one. */
function feed(edit: { positions?: (r: Record<string, unknown>[]) => void; votes?: (r: Record<string, unknown>[]) => void } = {}): typeof fetch {
  const positions: Record<string, unknown>[] = members.map((m) => ({ PersonID: m.id, FactionID: m.officialFaction, StartDate: `${m.from}T00:00:00+02:00`, FinishDate: m.to && `${m.to}T00:00:00+02:00` }));
  const plenum: Record<string, unknown>[] = votes.map((v) => ({ Id: v.id, VoteDateTime: `${v.at}:00+02:00`, VoteTitle: v.title, VoteSubject: null, ForOptionDesc: "" }));
  plenum.push({ ...plenum[0] }, { Id: 1, VoteDateTime: "2026-12-15T04:29:00+02:00", VoteTitle: "x", VoteSubject: "הסתייגות 19" });
  edit.positions?.(positions); edit.votes?.(plenum);
  return (async (input: string) => {
    const url = new URL(input), id = Number(url.searchParams.get("$filter")?.match(/eq (\d+)$/)?.[1]), skip = Number(url.searchParams.get("$skip"));
    const v = votes.find((x) => x.id === id);
    const rows = url.pathname.endsWith("KNS_PersonToPosition") ? positions : url.pathname.endsWith("KNS_PlenumVote") ? plenum
      : url.pathname.endsWith("KNS_Person") ? [{ Id: id, FirstName: "גל", LastName: "חדש" }]
      : v ? (Object.keys(CODE) as (keyof typeof CODE)[]).flatMap((c) => v[c].map((m) => ({ MkId: m, ResultCode: CODE[c] }))) : [];
    return Response.json({ "@odata.count": rows.length, value: rows.slice(skip, skip + 100) });
  }) as typeof fetch;
}

describe("Knesset feed", () => {
  it("reproduces the saved files, page by page, without the repeated and amendment votes", async () => {
    expect(await readMembers(members, 26, feed())).toEqual(members);
    expect(await readVotes("2026-12-10", members, votes, feed())).toEqual({ votes, detailVotes: 1 });
  });
  it("records a swap, and refuses a newcomer it cannot place or a house that is not 120", async () => {
    const swap = (faction: number) => feed({ positions: (r) => { r.find((x) => x.PersonID === 860)!.FinishDate = "2027-01-04T00:00:00+02:00"; r.push({ PersonID: 99999, FactionID: faction, StartDate: "2027-01-04T00:00:00+02:00", FinishDate: null }); } });
    const next = await readMembers(members, 26, swap(1113));
    expect(next.find((m) => m.id === 860)!.to).toBe("2027-01-04");
    expect(next.at(-1)).toMatchObject({ id: 99999, he: "גל חדש", faction: "likud", from: "2027-01-04", to: null });
    await expect(readMembers(members, 26, swap(1111))).rejects.toThrow("Place these members by hand");
    await expect(readMembers(members, 26, feed({ positions: (r) => { r.pop(); r.push({ PersonID: 860, FactionID: 1113, StartDate: "x", FinishDate: "2027-01-04" }); r.find((x) => x.PersonID === 860)!.FinishDate = "2027-01-04"; } }))).rejects.toThrow("not 120");
  });
  it("refuses a feed that drops a saved vote", async () => {
    await expect(readVotes("2026-12-10", members, votes, feed({ votes: (r) => { r.splice(3, 1); } }))).rejects.toThrow("no longer lists");
  });
  it("sorts votes by their official wording", () => {
    expect(isDetail("סעיף 1 כהצעת הוועדה")).toBe(true);
    expect(isDetail("")).toBe(false);
    for (const v of votes.filter((x) => x.kind === "noConfidence" || x.kind === "confidence")) expect(kindOf(v.title, "")).toBe(v.kind);
    expect(kindOf("הצעת חוק התקשורת", "לקבל את החוק בקריאה שלישית")).toBe("final");
    expect(kindOf("הצעת חוק מס רכוש", "להעביר את הצעת החוק לוועדה להכנה לקריאה שנייה ושלישית")).toBe("first");
  });
});
