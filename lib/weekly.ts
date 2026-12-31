/**
 * The weekly summary: one issue a week, published on /news and sent by email with the same text. An issue is a file in
 * data/weekly/. Most are automatic: `checked` holds the day the facts were read again, and scripts/weekly-gate.mjs has to
 * pass them (docs/weekly-edition.md). `approved` is the day a person approved an issue by hand. The email goes out only
 * for an approved one. scripts/build-briefings-index.mjs leaves every other file out of the index.
 */
import indexJson from "@/data/weekly/_index.json";
import { longDate, mediumDate } from "./format";
import { votes } from "./knesset";

export type WeeklySource = {
  name: string; date?: string; url: string;
  /** For the check: the words that say it, and the day they were last read there. */
  says?: string; read?: string;
};
export type WeeklyItem = { text: string; sources?: WeeklySource[] };
export type WeeklyFigure = { title: string; rows: { label: string; for: number; against: number }[]; note?: string };
export type Weekly = {
  date: string; from: string; to: string; approved: string | null; checked?: string;
  /** A short note on one big event, sent between weekly issues. */
  note?: true;
  title: string; lede: string; figure?: WeeklyFigure;
  /** The week told by the 120 seats: each step is a recorded vote (its id in data/knesset-votes.json), with its own words. lib/weekly-seats.ts draws it. */
  seats?: { vote: number; title: string; text: string;
    /** For the check: any count in the words besides the vote's own totals, by party ids or from another vote of the week. */
    counts?: { side: "for" | "against" | "abstained" | "present"; n: number; parties?: string[]; vote?: number }[] }[];
  /** The next date that matters, and the moment of the 120 seats that shows it (lib/hall/moments.ts). */
  next?: { date: string; /** The day is an estimate. */ about?: true; title: string; text: string; moment?: string; sources: WeeklySource[] };
  /** One question to talk about. It takes no side. */
  question?: string;
  sections: { heading: string; items: WeeklyItem[] }[];
};

export const SITE = "https://www.israelvotes.org";
export const weeklies = indexJson as Weekly[];
export const weeklyOn = (date: string) => weeklies.find((w) => w.date === date);
export const weeklyUrl = (w: Pick<Weekly, "date">) => `${SITE}/news/${w.date}`;
export const weeklySpan = (w: Weekly) => (w.note ? longDate(w.date) : `${longDate(w.from).replace(/, \d{4}$/, w.from.slice(0, 4) === w.to.slice(0, 4) ? "" : "$&")} to ${longDate(w.to)}`);
export const CHECKED = "Written by Claude from the site's own records and the linked reports, and checked against them before it is published. If something is wrong, please use the corrections page.";

/** The week's votes as bars, for the email and plain text, where the seats cannot move. */
const barsOf = (w: Weekly): WeeklyFigure | undefined => w.figure ?? (w.seats && { title: "The week in the Knesset’s 120 seats", rows: w.seats.flatMap((s) => { const v = votes.find((x) => x.id === s.vote); return v ? [{ label: `${s.title}. ${s.text}`, for: v.for.length, against: v.against.length }] : []; }) });
const NEXT = "The next date that matters", ASK = "One question to talk about";
const momentUrl = (slug: string) => `${SITE}/seats/${slug}`;

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const UNSUBSCRIBE = "{{{RESEND_UNSUBSCRIBE_URL}}}";

/** The issue as an email. Tables and inline styles, because mail programs drop everything else. */
export function weeklyHtml(w: Weekly): string {
  const link = (href: string, text: string) => `<a href="${esc(href)}" style="color:#1f4b8f">${esc(text)}</a>`;
  const src = (list?: WeeklySource[]) => (list?.length ? `<br><span style="font-size:13px;color:#5f5d57">${list.map((s) => `${link(s.url, s.name)}${s.date ? `, ${mediumDate(s.date)}` : ""}`).join("; ")}</span>` : "");
  const bars = barsOf(w), most = Math.max(1, ...(bars?.rows.flatMap((r) => [r.for, r.against]) ?? []));
  const bar = (n: number, color: string, side: string) => `<table role="presentation" cellpadding="0" cellspacing="0" width="100%"><tr><td width="${Math.max(1, Math.round((n / most) * 80))}%" style="background:${color};height:14px;font-size:1px;line-height:14px">&nbsp;</td><td style="padding-left:8px;font-size:14px"><b>${n}</b> ${side}</td></tr></table>`;
  const figure = bars ? `<h2 style="font:bold 20px Georgia,serif;margin:26px 0 8px">${esc(bars.title)}</h2>${bars.rows.map((r) => `<p style="margin:12px 0 4px;font-size:15px">${esc(r.label)}</p>${bar(r.for, "#2c62b5", "for")}${bar(r.against, "#c2521c", "against")}`).join("")}${bars.note ? `<p style="font-size:13px;color:#5f5d57">${esc(bars.note)}</p>` : ""}` : "";
  const head = (text: string) => `<h2 style="font:bold 20px Georgia,serif;color:#000;margin:26px 0 8px">${esc(text)}</h2>`;
  const next = w.next ? `${head(NEXT)}<p style="margin:0 0 14px"><b>${w.next.about ? "About " : ""}${esc(longDate(w.next.date))}. ${esc(w.next.title)}</b> ${esc(w.next.text)}${w.next.moment ? ` ${link(momentUrl(w.next.moment), "See it in the 120 seats")}` : ""}${src(w.next.sources)}</p>` : "";
  const ask = w.question ? `${head(ASK)}<p style="font:19px/1.5 Georgia,serif;margin:0 0 14px">${esc(w.question)}</p>` : "";
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(w.title)}</title></head><body style="margin:0;background:#f6f5f1"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 14px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;text-align:left;font:16px/1.55 -apple-system,'Segoe UI',Arial,sans-serif;color:#2a2925"><tr><td>
<p style="margin:0;font:bold 17px Georgia,serif"><a href="${SITE}" style="color:#000;text-decoration:none">Israel Votes</a></p>
<h1 style="font:bold 30px/1.15 Georgia,serif;color:#000;margin:18px 0 4px">${esc(w.title)}</h1>
<p style="margin:0 0 14px;font-size:14px;color:#5f5d57">${esc(weeklySpan(w))}</p>
<p style="font:19px/1.5 Georgia,serif">${esc(w.lede)}</p>${figure}
${w.sections.map((s) => `<h2 style="font:bold 20px Georgia,serif;color:#000;margin:26px 0 8px">${esc(s.heading)}</h2>${s.items.map((i) => `<p style="margin:0 0 14px">${esc(i.text)}${src(i.sources)}</p>`).join("")}`).join("\n")}${next}${ask}
<p style="margin:26px 0;border-top:1px solid #bdbab1;padding-top:14px;font-size:13px;color:#5f5d57">${esc(CHECKED)}<br><br>${link(weeklyUrl(w), "Read this on the site")} · ${link(`${SITE}/this-week`, "This week in the Knesset")} · ${link(`${SITE}/corrections`, "Corrections")}<br><a href="${UNSUBSCRIBE}" style="color:#1f4b8f">Unsubscribe</a></p>
</td></tr></table></td></tr></table></body></html>`;
}
export function weeklyText(w: Weekly): string {
  const bars = barsOf(w), from = (list?: WeeklySource[]) => (list?.length ? `\n${list.map((x) => `${x.name}: ${x.url}`).join("\n")}` : "");
  const figure = bars ? [bars.title.toUpperCase(), ...bars.rows.map((r) => `${r.label.replace(/\.$/, "")}: ${r.for} for, ${r.against} against`), ...(bars.note ? [bars.note] : []), ""] : [];
  const next = w.next ? [NEXT.toUpperCase(), `${w.next.about ? "About " : ""}${longDate(w.next.date)}. ${w.next.title} ${w.next.text}${w.next.moment ? `\n${momentUrl(w.next.moment)}` : ""}${from(w.next.sources)}\n`] : [];
  return [
    w.title, weeklySpan(w), "", w.lede, "", ...figure,
    ...w.sections.flatMap((s) => [s.heading.toUpperCase(), ...s.items.map((i) => `${i.text}${from(i.sources)}\n`)]),
    ...next, ...(w.question ? [ASK.toUpperCase(), w.question, ""] : []),
    CHECKED, `On the site: ${weeklyUrl(w)}`, `Unsubscribe: ${UNSUBSCRIBE}`,
  ].join("\n");
}
