/**
 * Read-only check of every source the automatic updates depend on: what the briefing can read, what the CEC and Knesset
 * pages return, and what the live lifecycle record says. No secrets, no model calls, no writes. Prints status only, never
 * article text. Run by .github/workflows/source-check.yml.
 */
import { FEEDS, fetchNews, parseFeed } from "../../lib/news";
import { captureArticle } from "../../lib/briefing-acquisition";
import { articleOf } from "../../lib/election-lifecycle/html";
import { probeLifecycleSources } from "../../lib/election-lifecycle/probe";
const section = (t: string) => console.log(`\n## ${t}`);
section("Feeds");
for (const f of FEEDS) {
  try {
    const r = await fetch(f.url, { headers: { "User-Agent": "Mozilla/5.0 (compatible; israelvotes.org news reader; +https://www.israelvotes.org)" }, signal: AbortSignal.timeout(10000) });
    const items = r.ok ? parseFeed(await r.text(), f) : [];
    console.log(f.outlet, f.url, r.status, `items=${items.length}`, `newest=${items.map((i) => i.published).sort().at(-1) ?? "none"}`);
  } catch (e) { console.log(f.outlet, f.url, String(e)); }
}
section("Articles in the briefing window");
const news = await fetchNews({ sinceHours: 36 });
console.log("failed", news.failed, "indexed", news.indexed, "items", news.items.length);
const rows = await Promise.all(news.items.slice(0, 60).map(async (i, n) => {
  const a = await captureArticle(i);
  let why = "";
  if (!a) try {
    const r = await fetch(i.url, { headers: { "User-Agent": "israelvotes.org public reference reader" }, signal: AbortSignal.timeout(10000) });
    const h = await r.text(), x = articleOf(h, r.url);
    why = `http=${r.status} bytes=${h.length} body=${x.body.length} published=${x.publishedAt} notice=${h.slice(0, 12000).match(/just a moment|verify you are human|enable javascript and cookies|access denied|subscribe to continue/i)?.[0]} server=${r.headers.get("server")}`;
  } catch (e) { why = String(e); }
  return `${n + 1} ${a ? "OK" : "--"} ${i.outlet} ${i.published} ${i.url.slice(0, 90)} ${a ? a.origin.kind : why}`;
}));
rows.forEach((r) => console.log(r));
section("Primary sources");
for (const r of await probeLifecycleSources()) console.log(JSON.stringify(r));
section("Live record");
const live = await fetch("https://www.israelvotes.org/api/election-lifecycle", { signal: AbortSignal.timeout(15000) });
const s = await live.json();
console.log(live.status, JSON.stringify({ cadence: s.cadence, archive: s.archive, basis: s.seatContext?.basis, seatStatus: s.seatContext?.seatStatus, updatedAt: s.seatContext?.updatedAt, seats: s.seatContext?.pointSeats, reasons: s.seatContext?.reasonCodes, politics: { status: s.politics?.status, formationState: s.politics?.formationState, stages: s.politics?.activeStages, withheld: s.politics?.withheldCount } }));
for (const h of s.health ?? []) console.log(JSON.stringify(h));
