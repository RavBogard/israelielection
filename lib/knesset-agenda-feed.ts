/** Reads the Knesset's announced committee meetings from its open data feed. Pure apart from the injected fetcher and translator; run by scripts/jobs/knesset-agenda.mts. */
import { readAll } from "./knesset-feed";
import type { Meeting } from "./knesset-agenda";

const CANCELLED = 193, CLOSED = "חסויה";
const tidy = (v: unknown) => String(v ?? "").replace(/\s+/g, " ").trim();
/** "2027-01-05T09:00:00+02:00" → Israel wall time. The feed writes Israel's own offset; anything else is converted. */
export function israelMinute(v: string): string {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Jerusalem", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(v)).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}

/** Every meeting from the given day on that has not been cancelled, earliest first. English titles already known are kept. */
export async function readAgenda(knesset: number, from: string, known: Meeting[], fetcher: typeof fetch = fetch): Promise<Meeting[]> {
  const rows = await readAll("KNS_CommitteeSession", { $filter: `KnessetNum eq ${knesset} and StartDate ge ${from}T00:00:00Z`, $orderby: "Id" }, fetcher);
  const english = new Map(known.flatMap((m) => m.items.flatMap((i) => (i.en ? [[i.he, i.en] as const] : []))));
  const out: Meeting[] = [];
  for (const r of rows.filter((x) => Number(x.StatusID) !== CANCELLED)) {
    const id = Number(r.Id), committee = Number(r.CommitteeID), at = typeof r.StartDate === "string" ? israelMinute(r.StartDate) : "";
    if (!id || !committee || !/^\d{4}(-\d\d){2}T\d\d:\d\d$/.test(at)) throw new Error(`Knesset feed: meeting ${id} has no committee or time`);
    const items = await readAll("KNS_CmtSessionItem", { $filter: `CommitteeSessionID eq ${id}`, $orderby: "Id" }, fetcher);
    const titles = [...new Set(items.sort((a, b) => Number(a.Ordinal ?? 0) - Number(b.Ordinal ?? 0)).map((i) => tidy(i.Name)).filter(Boolean))];
    out.push({ id, committee, at, ...(r.TypeDesc === CLOSED && { closed: true as const }), items: titles.map((he) => ({ he, ...(english.has(he) && { en: english.get(he)! }) })) });
  }
  return out.sort((a, b) => a.at.localeCompare(b.at) || a.id - b.id);
}

export type Translate = (titles: string[]) => Promise<{ he: string; en: string }[]>;
/** Fills in missing English titles. A title the translator drops, or returns in Hebrew, stays Hebrew only. */
export async function translateTitles(meetings: Meeting[], translate: Translate): Promise<Meeting[]> {
  const missing = [...new Set(meetings.flatMap((m) => m.items.filter((i) => !i.en).map((i) => i.he)))];
  if (!missing.length) return meetings;
  const got = new Map((await translate(missing)).filter((t) => t.en && t.en.length < 220 && !/[א-ת]/.test(t.en)).map((t) => [t.he, t.en.trim()]));
  return meetings.map((m) => ({ ...m, items: m.items.map((i) => (i.en || !got.has(i.he) ? i : { ...i, en: got.get(i.he)! })) }));
}
