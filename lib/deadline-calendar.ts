import { governmentInOffice as g } from "./government-in-office";
import { editionPath, type Lang } from "./i18n";
import { GOV_GRAPHICS } from "./i18n/gov-graphics";
import { pageText } from "./i18n/page-text";

/** The government's deadlines as an iCalendar feed (RFC 5545), so a reader's own calendar follows data/government-in-office.json. */
const HOST = "www.israelvotes.org";
const PAGE = "/government/how-it-could-end";
/** Not under /api: robots.txt closes that, and calendar services obey it. */
export const calendarPath = (lang: Lang) => `/calendar/${lang}.ics`;
export const webcalUrl = (lang: Lang) => `webcal://${HOST}${calendarPath(lang)}`;

const escape = (s: string) => s.replace(/[\\;,]/g, "\\$&").replace(/\r?\n/g, "\\n");
/** Lines may hold 75 bytes; a longer one continues after a line break and a space. Never splits a character. */
export function fold(line: string): string {
  const out: string[] = [];
  let part = "", size = 0;
  for (const ch of line) {
    const bytes = Buffer.byteLength(ch);
    if (size + bytes > 74) { out.push(part); part = ""; size = 0; }
    part += ch; size += bytes;
  }
  return [...out, part].join("\r\n ");
}
const compact = (iso: string) => iso.replaceAll("-", "");
const nextDay = (iso: string) => new Date(Date.parse(iso) + 86_400_000).toISOString().slice(0, 10);

export function deadlineCalendar(lang: Lang): string {
  const t = pageText(lang), url = `https://${HOST}${editionPath(PAGE, lang)}`;
  const lines = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Israel Votes//Government deadlines//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
    `X-WR-CALNAME:${escape(t("Israel's government: the deadlines"))}`, "REFRESH-INTERVAL;VALUE=DURATION:P1D", "X-PUBLISHED-TTL:P1D",
    ...g.dates.filter((d) => d.status === "ahead").flatMap((d) => {
      const id = d.id ?? d.date;
      const about = [t(d.text), d.approx ? t("The date is approximate.") : "", url].filter(Boolean).join("\n");
      return ["BEGIN:VEVENT", `UID:${id}@israelvotes.org`, `DTSTAMP:${compact(g.checked)}T000000Z`, `DTSTART;VALUE=DATE:${compact(d.date)}`, `DTEND;VALUE=DATE:${compact(nextDay(d.date))}`,
        `SUMMARY:${escape(GOV_GRAPHICS[lang].dates.titles[id] ?? t(d.title))}`, `DESCRIPTION:${escape(about)}`, `URL:${url}`, "TRANSP:TRANSPARENT", "END:VEVENT"];
    }),
    "END:VCALENDAR",
  ];
  return lines.map(fold).join("\r\n") + "\r\n";
}
