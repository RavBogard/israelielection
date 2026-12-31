import briefingsJson from "@/data/briefings/_index.json";
import { DESCRIPTION } from "@/lib/site";
import { weeklies, type Weekly } from "@/lib/weekly";

export const dynamic = "force-static";
export const revalidate = 900;

type FeedBriefing = {
  date: string;
  generatedAt: string;
  sentences: { text: string; sources: { outlet: string; title: string; url: string }[] }[];
};

const NEWS = "https://www.israelvotes.org/news";
const DAY = new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });

/** Escape text for XML element content and attribute values. */
function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

/** CDATA cannot contain "]]>"; split it across two sections. */
function cdata(s: string): string {
  return `<![CDATA[${s.replace(/]]>/g, "]]]]><![CDATA[>")}]]>`;
}

function itemHtml(b: FeedBriefing): string {
  return b.sentences
    .map((s) => {
      const srcs = s.sources.map((src) => `<a href="${esc(src.url)}">(${esc(src.outlet)}: ${esc(src.title)})</a>`).join(" ");
      return `<p>${esc(s.text)}${srcs ? ` ${srcs}` : ""}</p>`;
    })
    .join("");
}

function item(b: FeedBriefing): string {
  // The day's own page. The guid keeps the old anchor address so readers do not see every briefing again as new.
  const link = `${NEWS}/${b.date}`;
  const guid = `${NEWS}#${b.date}`;
  return [
    "<item>",
    `<title>${esc(`Briefing, ${DAY.format(new Date(`${b.date}T00:00:00Z`))}`)}</title>`,
    `<link>${esc(link)}</link>`,
    `<guid isPermaLink="false">${esc(guid)}</guid>`,
    `<pubDate>${new Date(b.generatedAt).toUTCString()}</pubDate>`,
    `<description>${cdata(itemHtml(b))}</description>`,
    "</item>",
  ].join("");
}

function issue(w: Weekly): string {
  const link = `${NEWS}/${w.date}`;
  const html = `<p>${esc(w.lede)}</p>${(w.seats ?? []).map((x) => `<p>${esc(`${x.title}. ${x.text}`)}</p>`).join("")}${w.sections.map((s) => `<h2>${esc(s.heading)}</h2>${s.items.map((i) => `<p>${esc(i.text)}${(i.sources ?? []).map((x) => ` <a href="${esc(x.url)}">(${esc(x.name)})</a>`).join("")}</p>`).join("")}`).join("")}${w.next ? `<h2>${esc(`${DAY.format(new Date(`${w.next.date}T00:00:00Z`))}: ${w.next.title}`)}</h2><p>${esc(w.next.text)}</p>` : ""}${w.question ? `<p>${esc(w.question)}</p>` : ""}`;
  return `<item><title>${esc(w.title)}</title><link>${esc(link)}</link><guid isPermaLink="true">${esc(link)}</guid><pubDate>${new Date(`${w.date}T12:00:00Z`).toUTCString()}</pubDate><description>${cdata(html)}</description></item>`;
}

export function GET() {
  const briefings = [...(briefingsJson as FeedBriefing[])].sort((a, b) => b.date.localeCompare(a.date));
  const newest = weeklies[0] && `${weeklies[0].date}T12:00:00Z`;
  const last = newest ? `<lastBuildDate>${new Date(newest).toUTCString()}</lastBuildDate>` : briefings[0] ? `<lastBuildDate>${new Date(briefings[0].generatedAt).toUTCString()}</lastBuildDate>` : "";
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${esc("Israel Votes: the weekly summary")}</title>
<link>${NEWS}</link>
<atom:link href="${NEWS}/feed.xml" rel="self" type="application/rss+xml"/>
<description>${esc(DESCRIPTION)}</description>
<language>en-us</language>
${last}
${[...weeklies.map(issue), ...briefings.map(item)].join("\n")}
</channel>
</rss>
`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
