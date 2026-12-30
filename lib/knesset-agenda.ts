/**
 * The committee meetings the Knesset has announced, from data/knesset-agenda.json (its open data feed, refreshed by
 * scripts/jobs/knesset-agenda.mts), with the hand-written notes in data/knesset-agenda-notes.json. A meeting with no
 * note still gets a topic, and the topic's reason, when its official Hebrew title names one of the subjects below.
 */
import agendaJson from "@/data/knesset-agenda.json";
import notesJson from "@/data/knesset-agenda-notes.json";
import { daysBetween, plusDays } from "./gov-days";

export type AgendaItem = { he: string; en?: string };
/** `at` is Israel time, YYYY-MM-DDTHH:MM. `committee` is the Knesset's own id. */
export type Meeting = { id: number; committee: number; at: string; closed?: true; items: AgendaItem[] };
export type Agenda = { checked: string; meetings: Meeting[] };
export type TopicId = "courts" | "government" | "budget" | "draft" | "police" | "inquiry" | "arab" | "territories" | "religion" | "diaspora";
export type AgendaNote = { id: number; topic: TopicId; title: string; short: string; why: string; sources: { name: string; date?: string; url: string }[] };
export type Topic = { id: TopicId; label: string; why: string; path: string; match: RegExp };

const word = (w: string) => `(?<![א-ת])[הבלמו]?(?:${w})(?![א-ת])`;
/** In the order that decides which topic a meeting naming two of them gets. Label and reason are page text, translated in lib/i18n/pages. */
export const TOPICS: readonly Topic[] = [
  { id: "draft", label: "The draft", path: "/government/agreements", match: new RegExp(`גיוס|יסוד: ?השירות|${word("שירות צבאי|בני ישיבות|תלמידי ישיבות|לומדי תורה")}`),
    why: "The coalition agreement bars the final votes on the 2027 budget until the Basic Law on service passes." },
  { id: "government", label: "Rules for who governs", path: "/government/agreements", match: /יסוד: ?הממשלה|יסוד: ?הכנסת|כהונת ראש ממשלה/,
    why: "Changing a Basic Law needs the consent of every party in the coalition, so any one of them can stop it." },
  { id: "courts", label: "Courts and prosecutors", path: "/government/agreements", match: new RegExp(`יסוד: ?השפיטה|מערכת המשפט|${word("בתי? ה?משפט|שופטים|בחירת שופטים")}|היועצ?ת? המשפטית? לממשלה|פרקליטות|פקודת המשטרה \\(מס' 45\\)`),
    why: "The coalition has promised a committee to draft constitutional rules, and has already repealed the 2026 law that weakened the attorney general." },
  { id: "police", label: "Police and protests", path: "/government/agreements", match: /הפגנ|אירועי המחאה|מח"ש|שוטרים/,
    why: "The coalition agreements promise a plan for 5,000 more police officers. How the police handle protests is argued over in the committees." },
  { id: "inquiry", label: "October 7", path: "/government/agreements", match: /שבעה באוקטובר|7 באוקטובר|ועדת חקירה ממלכתית|חטופים|פדויי שבי/,
    why: "The government approved a state inquiry into October 7 on December 14, and promised to review support for survivors of captivity and their families." },
  { id: "territories", label: "The occupied West Bank", path: "/government/agreements", match: /יהודה ושומרון|איו"ש|המינהל האזרחי|מינהלת ההתיישבות/,
    why: "The coalition agreement abolishes the Settlement Administration and says policy in the occupied West Bank must put security first." },
  { id: "arab", label: "Arab communities", path: "/government/agreements", match: /החברה הערבית|בחברה הערבית|היישובים הערביים|בדואי/,
    why: "The government promised a five-year plan against crime in Arab communities and the Negev within 60 days of taking office." },
  { id: "religion", label: "Religion and state", path: "/government/agreements", match: new RegExp(`${word("שבת|כשרות|גיור|רבנות|נישואין|כותל המערבי|שירותי דת")}`),
    why: "Yashar! and United Torah Judaism must both agree in writing before the rules on religion and state change." },
  { id: "budget", label: "The budget", path: "/government/how-it-could-end", match: /תקציב המדינה|חוק התקציב|תקציב לשנ(ת|ים|ות) (הכספים )?202[78]|תקציב דו.שנתי|ה?תו?כנית הכלכלית|מס ערך מוסף|מע"מ/,
    why: "If the 2027 budget has not passed by May 9, 2027, the Knesset dissolves and Israel votes again." },
  { id: "diaspora", label: "Jews abroad and aliyah", path: "/communities", match: /תפוצות|קהיל(ה|ת|ות) יהודי|יהדות התפוצות|קליטתם|העלאתם|אנטישמיות|חוק השבות/,
    why: "Committees are where the Knesset hears from Jewish communities abroad and checks how new immigrants are received." },
];
export const topicOf = (id: TopicId) => TOPICS.find((t) => t.id === id)!;

export const agenda = agendaJson as Agenda;
export const notes = notesJson.notes as AgendaNote[];
/** Committee names in English, by the Knesset's id. A committee missing here is named by the Hebrew in the feed's own list. */
export const COMMITTEES = notesJson.committees as Record<string, string>;
export const committeeName = (id: number) => COMMITTEES[id] ?? "A Knesset committee";
export const sessionUrl = (id: number) => `https://main.knesset.gov.il/Activity/committees/Pages/AllCommitteesAgenda.aspx?Tab=3&ItemID=${id}`;

export type Watched = Meeting & { topic: Topic; note?: AgendaNote };
export function watched(m: Meeting, list: AgendaNote[] = notes): Watched | null {
  const note = list.find((n) => n.id === m.id);
  if (note) return { ...m, topic: topicOf(note.topic), note };
  if (m.closed) return null; // nobody outside the room can follow it
  const topic = TOPICS.find((t) => m.items.some((i) => t.match.test(i.he)));
  return topic ? { ...m, topic } : null;
}

export const weekday = (iso: string) => new Date(`${iso}T12:00:00Z`).getUTCDay();
export const weekStart = (iso: string) => plusDays(iso, -weekday(iso));
/**
 * The five days committees sit, Sunday to Thursday. The page turns to the coming week on Thursday, or sooner once
 * nothing worth watching is left in this one and the next has something.
 */
export function weekInView(today: string, watch: string[] = []): string[] {
  const own = weekStart(today), next = plusDays(own, 7), between = (from: string, to: string) => watch.some((d) => d >= from && d < to);
  const start = weekday(today) >= 4 || (!between(today, next) && between(next, plusDays(next, 7))) ? next : own;
  return [0, 1, 2, 3, 4].map((n) => plusDays(start, n));
}
export type WeekView = { days: { date: string; watch: Watched[]; rest: Meeting[] }[]; watch: Watched[]; total: number; later: Watched[]; laterTotal: number; stale: boolean };
export function weekView(today: string, a: Agenda = agenda, list: AgendaNote[] = notes): WeekView {
  const week = weekInView(today, a.meetings.filter((m) => watched(m, list)).map((m) => m.at.slice(0, 10)));
  const days = week.map((date) => {
    const all = a.meetings.filter((m) => m.at.startsWith(date)), watch = all.flatMap((m) => watched(m, list) ?? []);
    return { date, watch, rest: all.filter((m) => !watch.some((w) => w.id === m.id)) };
  });
  const after = a.meetings.filter((m) => m.at.slice(0, 10) > week[4]);
  return {
    days, watch: days.flatMap((d) => d.watch), total: days.reduce((n, d) => n + d.watch.length + d.rest.length, 0),
    later: after.flatMap((m) => watched(m, list) ?? []), laterTotal: after.length,
    stale: daysBetween(a.checked, today) > 3,
  };
}
