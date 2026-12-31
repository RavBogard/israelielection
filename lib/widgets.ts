/**
 * The widgets other sites can embed, at /embed/<widget>/<item>. An address is a promise: it stands in other people's
 * articles for years, so never rename or drop one. Shared by the pages, the picker on /widgets and app/api/oembed, so
 * it imports no data; what each widget offers is listed by lib/widget-items.ts.
 */
import type { Metadata } from "next";
import { editionPath, pathLang, enPath, type Lang } from "./i18n";

export const ORIGIN = "https://www.israelvotes.org";
/** `height` is the frame's height until public/embed.js fits it, and for good where a site strips scripts: enough at 340 pixels wide. */
export const WIDGETS = [
  { id: "moment", height: 800, title: "The Knesset’s 120 seats", text: "Readers swipe through past governments, recorded votes and what could happen next. It opens on the moment you choose." },
  { id: "vote", height: 890, title: "How the Knesset voted", text: "One recorded vote, seat by seat, with how every member voted." },
  { id: "party", height: 460, title: "One party", text: "Who leads it, how many seats it has and where it stands with the government." },
  { id: "countdown", height: 400, title: "Countdown to a deadline", text: "Days left to a date that could end the government, and what follows if it is missed." },
  { id: "seats", height: 460, title: "Who sits where, on one line", text: "The coalition, its outside support and the opposition on one bar." },
  { id: "count", height: 880, title: "Would it pass?", text: "Readers set how each party votes and see whether a budget passes." },
] as const;
export type WidgetId = (typeof WIDGETS)[number]["id"];
export type Theme = "light" | "dark" | "auto";
export const isWidget = (id: string): id is WidgetId => WIDGETS.some((w) => w.id === id);

/** The two full-size widgets that came first keep their own addresses. */
export const FULL = [
  { id: "deadlines", height: 980, title: "Will Israel's government last?", text: "The dates that could end the government, with the days left and what follows if each is missed. The count changes by itself every day." },
  { id: "grid", height: 1040, title: "Who sits where in the Knesset", text: "All 120 seats: the coalition, its outside support and the opposition. It follows any party that changes sides." },
] as const;

export const widgetPath = (id: string, item: string | null, lang: Lang, theme: Theme = "light") => `${editionPath(`/embed/${id}${item ? `/${item}` : ""}`, lang)}${theme === "light" ? "" : `?theme=${theme}`}`;

const quote = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
/** Works alone where scripts are stripped; with the script, the frame takes the widget's own height. */
export const embedCode = (path: string, height: number, title: string, origin = ORIGIN) =>
  `<iframe src="${quote(origin + path)}" title="${quote(title)}" width="100%" height="${height}" frameborder="0" style="border:0;display:block;max-width:640px;margin:16px auto" loading="lazy"${/\/embed\/moment\//.test(path) ? ' allow="clipboard-write; web-share"' : ""}></iframe>\n<script async src="${origin}/embed.js"></script>`;

/** Which widget an address names, or null for any other address. Accepts both domains and every edition. */
export function readEmbedUrl(url: string): { path: string; id: string; item: string | null; lang: Lang; height: number } | null {
  let u: URL;
  try { u = new URL(url); } catch { return null; }
  if (!/^(?:www\.)?(?:israelvotes|israelielection)\.org$/.test(u.hostname) || !/^https?:$/.test(u.protocol)) return null;
  const lang = pathLang(u.pathname), m = /^\/embed\/([a-z]+)(?:\/([a-z0-9-]+))?\/?$/.exec(enPath(u.pathname));
  if (!m) return null;
  const [, id, item = null] = m, known = item ? WIDGETS.find((w) => w.id === id) : FULL.find((w) => w.id === id), theme = u.searchParams.get("theme");
  return known ? { path: widgetPath(id, item, lang, theme === "dark" || theme === "auto" ? theme : "light"), id, item, lang, height: known.height } : null;
}

/** WordPress and other editors read the oEmbed link to turn a pasted address into the widget (app/api/oembed). */
export const embedMetadata = (title: string, path: string, lang: Lang): Metadata => ({
  title, robots: { index: false, follow: true }, alternates: { types: { "application/json+oembed": `${ORIGIN}/api/oembed?url=${encodeURIComponent(`${ORIGIN}${editionPath(path, lang)}`)}` } },
});
