import { describe, expect, it } from "vitest";
import { agenda, COMMITTEES, notes, TOPICS, topicOf, watched, weekInView, weekView, type Meeting } from "./knesset-agenda";
import { israelMinute, readAgenda, translateTitles } from "./knesset-agenda-feed";

const meeting = (he: string, more: Partial<Meeting> = {}): Meeting => ({ id: 1, committee: 4305, at: "2027-01-05T09:00", items: [{ he }], ...more });

describe("the week in view", () => {
  it("runs Sunday to Thursday and turns to the coming week on Thursday", () => {
    expect(weekInView("2026-12-30")).toEqual(["2026-12-27", "2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31"]);
    for (const day of ["2026-12-31", "2027-01-01", "2027-01-02", "2027-01-03", "2027-01-06"]) expect(weekInView(day)[0]).toBe("2027-01-03");
  });
  it("turns sooner when only the coming week has something to watch", () => {
    expect(weekInView("2026-12-29", ["2027-01-05"])[0]).toBe("2027-01-03");
    expect(weekInView("2026-12-29", ["2026-12-30", "2027-01-05"])[0]).toBe("2026-12-27");
    expect(weekInView("2026-12-29", ["2027-01-12"])[0]).toBe("2026-12-27");
  });
  it("counts every meeting once and says when the schedule is old", () => {
    const a = { checked: "2027-01-01", meetings: [meeting("הצעת חוק התקציב"), meeting("מצב הכבישים", { id: 2 }), meeting("חוק הגיוס", { id: 3, at: "2027-01-12T09:00" })] };
    const w = weekView("2027-01-04", a, []);
    expect([w.total, w.watch.length, w.days[2].rest.length, w.later.map((m) => m.topic.id), w.stale]).toEqual([2, 1, 1, ["draft"], false]);
    expect(weekView("2027-01-05", a, []).stale).toBe(true);
  });
});

describe("matching a meeting to a subject", () => {
  it.each([
    ["הצעת חוק שירות ביטחון (גיוס בני ישיבות)", "draft"], ["חוק-יסוד: הממשלה (תיקון)", "government"], ["עומס בבתי המשפט", "courts"], ["הצעת חוק התקציב לשנת הכספים 2027", "budget"],
    ["העלאת מע\"מ", "budget"], ["אלימות שוטרים בהפגנות", "police"], ["הפשיעה בחברה הערבית", "arab"], ["תחבורה ציבורית בשבת", "religion"], ["גביית מיסים ביהודה ושומרון", "territories"], ["מצב קהילת יהודי צרפת", "diaspora"],
  ])("%s is %s", (he, id) => expect(watched(meeting(he), [])?.topic.id).toBe(id));
  it.each(["תקציב הכנסת – העברה בין תכניות", "סדרי ישיבות הוועדה", "הצעת התקציב לשנת הכספים 2025 - סכום ההקצאה השנתי מהקרן לאזרחי ישראל", "הדיון נחשבת לפתוח", "הצבעה לבחירת ועדת המשנה למודיעין"])("%s is none", (he) => expect(watched(meeting(he), [])).toBeNull());
  it("leaves a closed meeting out", () => expect(watched(meeting("חוק הגיוס", { closed: true }), [])).toBeNull());
  it("lets a hand-written note decide", () => expect(watched(meeting("מצב הכבישים"), [{ id: 1, topic: "arab", title: "", short: "", why: "", sources: [] }])?.topic.id).toBe("arab"));
});

describe("the saved schedule and its notes", () => {
  it("is well formed, in order, with no meeting twice", () => {
    expect(agenda.checked).toMatch(/^\d{4}-\d\d-\d\d$/);
    expect(new Set(agenda.meetings.map((m) => m.id)).size).toBe(agenda.meetings.length);
    expect(agenda.meetings.map((m) => m.at)).toEqual(agenda.meetings.map((m) => m.at).sort());
    for (const m of agenda.meetings) { expect(m.at).toMatch(/^\d{4}-\d\d-\d\dT\d\d:\d\d$/); for (const i of m.items) { expect(i.he).toMatch(/[א-ת]/); if (i.en) expect(i.en).not.toMatch(/[א-ת]/); } }
  });
  it("has notes that name a subject, fit the calendar and cite dated sources", () => {
    expect(new Set(notes.map((n) => n.id)).size).toBe(notes.length);
    for (const n of notes) { expect(topicOf(n.topic)).toBeTruthy(); expect(n.short.length).toBeLessThan(34); expect(n.why.length).toBeGreaterThan(60); for (const s of n.sources) { expect(s.url).toMatch(/^https:\/\//); expect(s.date).toBeTruthy(); } }
    for (const m of agenda.meetings.filter((x) => notes.some((n) => n.id === x.id))) expect(COMMITTEES[m.committee]).toBeTruthy();
  });
  it("gives every subject a reason", () => { for (const t of TOPICS) expect(t.why).toMatch(/\.$/); });
});

describe("reading the feed", () => {
  const page = (value: unknown[]) => new Response(JSON.stringify({ value, "@odata.count": value.length }));
  const feed = (sessions: unknown[], items: Record<number, unknown[]> = {}) => (async (url: string) => {
    const u = decodeURIComponent(url);
    return u.includes("KNS_CommitteeSession?") ? page(sessions) : page(items[Number(/CommitteeSessionID eq (\d+)/.exec(u)![1])] ?? []);
  }) as unknown as typeof fetch;
  const s = (Id: number, StartDate: string, more = {}) => ({ Id, CommitteeID: 4305, StatusID: 192, TypeDesc: "פתוחה", StartDate, ...more });
  it("drops cancelled meetings, orders the rest, marks closed ones and keeps known English", async () => {
    const got = await readAgenda(26, "2027-01-03", [meeting("א", { items: [{ he: "א", en: "A" }] })], feed(
      [s(3, "2027-01-06T09:00:00+02:00"), s(1, "2027-01-04T09:00:00+02:00", { TypeDesc: "חסויה" }), s(2, "2027-01-05T09:00:00+02:00", { StatusID: 193 })],
      { 3: [{ Ordinal: 2, Name: "ב\n " }, { Ordinal: 1, Name: "א" }] }));
    expect(got).toEqual([{ id: 1, committee: 4305, at: "2027-01-04T09:00", closed: true, items: [] }, { id: 3, committee: 4305, at: "2027-01-06T09:00", items: [{ he: "א", en: "A" }, { he: "ב" }] }]);
  });
  it("refuses a meeting with no time", async () => { await expect(readAgenda(26, "2027-01-03", [], feed([s(1, null as unknown as string)]))).rejects.toThrow(/no committee or time/); });
  it("reads times in Israel, summer and winter", () => { expect(israelMinute("2027-01-05T09:00:00+02:00")).toBe("2027-01-05T09:00"); expect(israelMinute("2027-07-05T06:00:00Z")).toBe("2027-07-05T09:00"); });
  it("asks only for missing titles and ignores Hebrew answers", async () => {
    let asked: string[] = [];
    const got = await translateTitles([meeting("א", { items: [{ he: "א", en: "A" }, { he: "ב" }, { he: "ג" }] })], async (t) => { asked = t; return [{ he: "ב", en: "B" }, { he: "ג", en: "ג" }]; });
    expect(asked).toEqual(["ב", "ג"]);
    expect(got[0].items).toEqual([{ he: "א", en: "A" }, { he: "ב", en: "B" }, { he: "ג" }]);
  });
});
