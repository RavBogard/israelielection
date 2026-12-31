import type { NextRequest } from "next/server";
import { widgetItems } from "@/lib/widget-items";
import { embedCode, FULL, isWidget, ORIGIN, readEmbedUrl } from "@/lib/widgets";
import { pageText } from "@/lib/i18n/page-text";

/** oEmbed (oembed.com): an editor that is given a widget's address asks here for the code to show it. */
export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams, w = readEmbedUrl(q.get("url") ?? ""), headers = { "Access-Control-Allow-Origin": "*", "Cache-Control": "public, max-age=0, s-maxage=3600" };
  if ((q.get("format") ?? "json") !== "json") return Response.json({ error: "Only format=json is offered." }, { status: 501, headers });
  const title = !w ? undefined : isWidget(w.id) ? widgetItems(w.id, w.lang).find((i) => i.id === w.item)?.title : pageText(w.lang)(FULL.find((f) => f.id === w.id)!.title);
  if (!w || !title) return Response.json({ error: "Not the address of an Israel Votes widget." }, { status: 404, headers });
  const width = Math.min(640, Math.max(280, Number(q.get("maxwidth")) || 640)), height = Math.min(w.height, Number(q.get("maxheight")) || w.height);
  // WordPress shows the quoted link until the frame reports its height, and drops the script, which it does not need.
  const link = `<blockquote><a href="${(ORIGIN + w.path).replace(/&/g, "&amp;")}">${title.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</a></blockquote>`;
  return Response.json({ version: "1.0", type: "rich", provider_name: "Israel Votes", provider_url: ORIGIN, title, width, height, cache_age: 86400, html: link + embedCode(w.path, height, title) }, { headers });
}
