/**
 * The weekly summary: one issue a week, published on /news and sent by email with the same text. An issue is a file in
 * data/weekly/. It reaches the site and the email only once `approved` holds the day Daniel approved it:
 * scripts/build-briefings-index.mjs leaves every other file out of the index.
 */
import indexJson from "@/data/weekly/_index.json";
import { longDate, mediumDate } from "./format";

export type WeeklySource = { name: string; date?: string; url: string };
export type WeeklyItem = { text: string; sources?: WeeklySource[] };
export type WeeklyFigure = { title: string; rows: { label: string; for: number; against: number }[]; note?: string };
export type Weekly = {
  date: string; from: string; to: string; approved: string | null;
  /** A short note on one big event, sent between weekly issues. */
  note?: true;
  title: string; lede: string; figure?: WeeklyFigure;
  sections: { heading: string; items: WeeklyItem[] }[];
};

export const SITE = "https://www.israelvotes.org";
export const weeklies = indexJson as Weekly[];
export const weeklyOn = (date: string) => weeklies.find((w) => w.date === date);
export const weeklyUrl = (w: Pick<Weekly, "date">) => `${SITE}/news/${w.date}`;
export const weeklySpan = (w: Weekly) => (w.note ? longDate(w.date) : `${longDate(w.from).replace(/, \d{4}$/, w.from.slice(0, 4) === w.to.slice(0, 4) ? "" : "$&")} to ${longDate(w.to)}`);
export const CHECKED = "Written by Claude from the site's own records and the linked reports, and read by Rabbi Daniel Bogard before it goes out. If something is wrong, please use the corrections page.";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const UNSUBSCRIBE = "{{{RESEND_UNSUBSCRIBE_URL}}}";

/** The issue as an email. Tables and inline styles, because mail programs drop everything else. */
export function weeklyHtml(w: Weekly): string {
  const link = (href: string, text: string) => `<a href="${esc(href)}" style="color:#1f4b8f">${esc(text)}</a>`;
  const src = (list?: WeeklySource[]) => (list?.length ? `<br><span style="font-size:13px;color:#5f5d57">${list.map((s) => `${link(s.url, s.name)}${s.date ? `, ${mediumDate(s.date)}` : ""}`).join("; ")}</span>` : "");
  const most = Math.max(1, ...(w.figure?.rows.flatMap((r) => [r.for, r.against]) ?? []));
  const bar = (n: number, color: string, side: string) => `<table role="presentation" cellpadding="0" cellspacing="0" width="100%"><tr><td width="${Math.max(1, Math.round((n / most) * 80))}%" style="background:${color};height:14px;font-size:1px;line-height:14px">&nbsp;</td><td style="padding-left:8px;font-size:14px"><b>${n}</b> ${side}</td></tr></table>`;
  const figure = w.figure ? `<h2 style="font:bold 20px Georgia,serif;margin:26px 0 8px">${esc(w.figure.title)}</h2>${w.figure.rows.map((r) => `<p style="margin:12px 0 4px;font-size:15px">${esc(r.label)}</p>${bar(r.for, "#2c62b5", "for")}${bar(r.against, "#c2521c", "against")}`).join("")}${w.figure.note ? `<p style="font-size:13px;color:#5f5d57">${esc(w.figure.note)}</p>` : ""}` : "";
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(w.title)}</title></head><body style="margin:0;background:#f6f5f1"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 14px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;text-align:left;font:16px/1.55 -apple-system,'Segoe UI',Arial,sans-serif;color:#2a2925"><tr><td>
<p style="margin:0;font:bold 17px Georgia,serif"><a href="${SITE}" style="color:#000;text-decoration:none">Israel Votes</a></p>
<h1 style="font:bold 30px/1.15 Georgia,serif;color:#000;margin:18px 0 4px">${esc(w.title)}</h1>
<p style="margin:0 0 14px;font-size:14px;color:#5f5d57">${esc(weeklySpan(w))}</p>
<p style="font:19px/1.5 Georgia,serif">${esc(w.lede)}</p>${figure}
${w.sections.map((s) => `<h2 style="font:bold 20px Georgia,serif;color:#000;margin:26px 0 8px">${esc(s.heading)}</h2>${s.items.map((i) => `<p style="margin:0 0 14px">${esc(i.text)}${src(i.sources)}</p>`).join("")}`).join("\n")}
<p style="margin:26px 0;border-top:1px solid #bdbab1;padding-top:14px;font-size:13px;color:#5f5d57">${esc(CHECKED)}<br><br>${link(weeklyUrl(w), "Read this on the site")} · ${link(`${SITE}/this-week`, "This week in the Knesset")} · ${link(`${SITE}/corrections`, "Corrections")}<br><a href="${UNSUBSCRIBE}" style="color:#1f4b8f">Unsubscribe</a></p>
</td></tr></table></td></tr></table></body></html>`;
}
export function weeklyText(w: Weekly): string {
  const figure = w.figure ? [w.figure.title.toUpperCase(), ...w.figure.rows.map((r) => `${r.label}: ${r.for} for, ${r.against} against`), ...(w.figure.note ? [w.figure.note] : []), ""] : [];
  return [
    w.title, weeklySpan(w), "", w.lede, "", ...figure,
    ...w.sections.flatMap((s) => [s.heading.toUpperCase(), ...s.items.map((i) => `${i.text}${i.sources?.length ? `\n${i.sources.map((x) => `${x.name}: ${x.url}`).join("\n")}` : ""}\n`)]),
    CHECKED, `On the site: ${weeklyUrl(w)}`, `Unsubscribe: ${UNSUBSCRIBE}`,
  ].join("\n");
}
