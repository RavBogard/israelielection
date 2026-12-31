/**
 * The widgets other sites can embed, at /embed/<widget>/<item>. An address is a promise: it stands in other people's
 * articles for years, so never rename or drop one. Shared by the pages, the picker on /widgets and app/api/oembed, so
 * it imports no data; what each widget offers is listed by lib/widget-items.ts.
 */
import type { Metadata } from "next";
import { editionPath, pathLang, enPath, type Lang } from "./i18n";

export const ORIGIN = "https://www.israelvotes.org";
/** `height` is the frame's height until public/embed.js fits it, and for good where a site strips scripts: enough at 340 pixels wide. "seats" is no longer offered on /widgets, because the full grid does its work; its address stays. */
export const WIDGETS = [
  { id: "moment", height: 800, title: "The Knesset’s 120 seats", text: "For a story on where things stand. Readers swipe through past governments, recorded votes and what could happen next, and tap any seat to see who sits there. It opens on the moment you choose." },
  { id: "vote", height: 890, title: "How the Knesset voted", text: "For a story on a vote. Whether it passed, which parties were for and against, and how every member voted. Choose one vote, or have the widget follow the newest." },
  { id: "party", height: 680, title: "One party", text: "For a story about one party. How big it is, who leads it and how it has voted." },
  { id: "countdown", height: 460, title: "Countdown to a deadline", text: "For a sidebar, or the foot of a story. Days left to one date, and what follows if it is missed." },
  { id: "seats", height: 560, title: "Who sits where in the Knesset", text: "The coalition, its outside support and the opposition." },
  { id: "count", height: 980, title: "Would a budget pass?", text: "For a story on the budget. Readers tap a party, its members change sides, and the count says whether the budget passes." },
] as const;
export type WidgetId = (typeof WIDGETS)[number]["id"];
export type Theme = "light" | "dark" | "auto";
export const isWidget = (id: string): id is WidgetId => WIDGETS.some((w) => w.id === id);

/** The two full-size widgets that came first keep their own addresses. */
export const FULL = [
  { id: "deadlines", height: 980, title: "Will Israel's government last?", text: "For a story on how long the government can last. The dates that could end it, on a calendar that fills in day by day, with what follows if each is missed." },
  { id: "grid", height: 1040, title: "Who sits where in the Knesset", text: "For an explainer, or any story that has to say who governs. All 120 members and every party, by whether it is in the government, backs it from outside or opposes it. It follows any party that changes sides." },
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
