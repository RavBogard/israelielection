/** Reads who holds which office and committee seat from the Knesset's open data feed. Pure apart from the injected fetcher; run by scripts/jobs/knesset-posts.mts. */
import type { Member } from "./knesset";
import { day, readAll } from "./knesset-feed";
import type { CommitteeKind, HouseRole, KnessetPosts, OfficeRole, SeatRole } from "./knesset-posts";

/** The feed's position ids (KNS_Position). Men's and women's forms of one office are separate ids. */
const OFFICE: Record<number, OfficeRole> = { 45: "pm", 51: "actingPm", 73: "alternatePm", 31: "deputyPm", 50: "deputyPm", 65: "deputyPm", 39: "minister", 57: "minister", 40: "deputy", 59: "deputy", 285079: "deputy", 285080: "deputy" };
const HOUSE: Record<number, HouseRole> = { 122: "speaker", 123: "speaker", 70: "deputySpeaker", 71: "deputySpeaker", 130: "oppositionLeader", 131: "oppositionLeader", 29: "coalitionChair", 30: "coalitionChair", 48: "factionChair" };
const SEAT: Record<number, SeatRole> = { 41: "chair", 42: "member", 66: "member", 67: "substitute", 663: "observer" };
/** Being a member (43, 61), sitting with a faction (54), and the speaker who only opened the first sitting (285078). */
const IGNORED = new Set([43, 61, 54, 285078]);
const KIND: Record<string, CommitteeKind> = { "ועדת הכנסת": "main", "ועדה ראשית": "main", "ועדה מיוחדת": "special", "ועדה משותפת": "joint", "ועדת משנה": "sub" };
const RANK: readonly SeatRole[] = ["chair", "member", "substitute", "observer"];

/** Every office and seat held now. Throws, so nothing is written, when the answer is not a whole government or names someone unknown. */
export async function readPosts(known: KnessetPosts, members: Member[], knesset: number, fetcher: typeof fetch = fetch): Promise<KnessetPosts> {
  const rows = (await readAll("KNS_PersonToPosition", { $filter: `KnessetNum eq ${knesset} and PositionID ne 54 and FinishDate eq null`, $orderby: "Id" }, fetcher))
    .filter((r) => !IGNORED.has(Number(r.PositionID)));
  const strange = [...new Set(rows.map((r) => Number(r.PositionID)).filter((p) => !OFFICE[p] && !HOUSE[p] && !SEAT[p]))];
  if (strange.length) throw new Error(`Unknown position ids: ${strange.join(", ")}`);
  const byId = new Map(members.map((m) => [m.id, m]));
  const sits = (id: number) => { const m = byId.get(id); return !!m && !m.to; };

  const inOffice = rows.filter((r) => OFFICE[Number(r.PositionID)]);
  const government = Math.max(...inOffice.map((r) => Number(r.GovernmentNum)));
  const current = inOffice.filter((r) => Number(r.GovernmentNum) === government);
  const offices: KnessetPosts["offices"] = [], ministries = new Map<number, string>(), people: KnessetPosts["people"] = [];
  for (const r of current) {
    const person = Number(r.PersonID), role = OFFICE[Number(r.PositionID)], ministry = Number(r.GovMinistryID);
    ministries.set(ministry, String(r.GovMinistryName).trim());
    offices.push({ person, role, ministry, title: String(r.DutyDesc ?? "").trim(), from: day(r.StartDate)! });
    if (byId.has(person) || people.some((p) => p.id === person)) continue;
    const before = known.people.find((p) => p.id === person);
    if (before) { people.push(before); continue; }
    const row = (await readAll("KNS_Person", { $filter: `Id eq ${person}` }, fetcher))[0];
    const he = `${row?.FirstName ?? ""} ${row?.LastName ?? ""}`.trim();
    if (!he) throw new Error(`Knesset feed: no name for ${person}`);
    people.push({ id: person, name: he, he, faction: null });
  }
  if (offices.filter((o) => o.role === "pm").length !== 1) throw new Error("The feed does not give exactly one prime minister");
  const ministers = new Set(offices.filter((o) => o.role !== "deputy").map((o) => o.person)).size;
  if (ministers < 10) throw new Error(`The feed gives only ${ministers} ministers`);

  // Seats can outlast the member by a day or two in the feed, so only sitting members keep theirs.
  const house = rows.filter((r) => HOUSE[Number(r.PositionID)] && sits(Number(r.PersonID))).map((r) => ({ member: Number(r.PersonID), role: HOUSE[Number(r.PositionID)], from: day(r.StartDate)! }));
  const best = new Map<string, KnessetPosts["seats"][number]>();
  for (const r of rows.filter((x) => SEAT[Number(x.PositionID)] && sits(Number(x.PersonID)))) {
    const seat = { member: Number(r.PersonID), committee: Number(r.CommitteeID), role: SEAT[Number(r.PositionID)], from: day(r.StartDate)! };
    const key = `${seat.committee}:${seat.member}`, held = best.get(key); // a chair is listed as a member too
    if (!held || RANK.indexOf(seat.role) < RANK.indexOf(held.role)) best.set(key, seat);
  }
  const open = (await readAll("KNS_Committee", { $filter: `KnessetNum eq ${knesset}`, $orderby: "Id" }, fetcher)).filter((r) => !r.FinishDate);
  const committees = open.map((r) => {
    const kind = KIND[String(r.CommitteeTypeDesc)];
    if (!kind) throw new Error(`Unknown committee type: ${String(r.CommitteeTypeDesc)}`);
    return { id: Number(r.Id), he: String(r.Name).trim(), kind, parent: r.ParentCommitteeID ? Number(r.ParentCommitteeID) : null };
  });
  const seats = [...best.values()].filter((s) => committees.some((c) => c.id === s.committee));
  if (seats.length < 100) throw new Error(`The feed gives only ${seats.length} committee seats`);
  return { ...known, government, people, ministries: [...ministries].map(([id, he]) => ({ id, he })), offices, house, committees: committees.filter((c) => seats.some((s) => s.committee === c.id)), seats };
}
