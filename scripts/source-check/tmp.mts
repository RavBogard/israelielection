import { htmlTables, articleOf } from "../../lib/election-lifecycle/html";
import { fetchPrimary, sourceRecord } from "../../lib/election-lifecycle/acquisition";
import { parseOfficialSeats, officialOptions } from "../../lib/election-lifecycle/official";
import { governmentsFormed } from "../../lib/election-lifecycle/knesset-government";
import registry from "../../data/election-lifecycle-sources.json";
import { fetchNews } from "../../lib/news";
import { captureAcrossOutlets } from "../../lib/briefing-acquisition";
const now = new Date().toISOString(), out = (n: string, v: unknown) => console.log(`### ${n}\n${typeof v === "string" ? v : JSON.stringify(v)}`);
try {
  const u = "https://votes26.bechirot.gov.il/nationalresults", h = await fetchPrimary(u, ["votes26.bechirot.gov.il"]);
  const at = h.indexOf("תוצאות סופיות רשמיות"); out("HEAD", h.slice(at - 300, at + 200));
  const t = htmlTables(h); out("TABLES", t.map((x) => x.length)); out("TABLE", t[0]);
  const s = parseOfficialSeats(h, officialOptions(now, u)); out("OFFICIAL", { seats: s.pointSeats, votes: s.officialVotes, reasons: s.reasonCodes, pub: s.publishedAt, stat: s.statutoryPublication });
} catch (e) { out("OFFICIAL ERR", String(e)); }
try {
  const s = registry.sources.find((x) => x.id === "knesset-government")!, b = await fetchPrimary(s.index, s.hosts);
  out("GOV", governmentsFormed(b, sourceRecord("knesset-government:x", "Knesset", s.index, "knesset", b, now), now));
} catch (e) { out("GOV ERR", String(e)); }
const news = await fetchNews({ sinceHours: 36 });
const r = await captureAcrossOutlets(news.items); out("CAPTURE", { attempted: r.attempted, outlets: r.outlets, got: r.articles.map((a) => [a.outlet, a.title.slice(0, 80), a.body.length, a.origin]) });
const jp = news.items.filter((i) => i.outlet === "Jerusalem Post").slice(0, 4);
for (const i of jp) { const h = await (await fetch(i.url, { headers: { "User-Agent": "israelvotes.org public reference reader" } })).text(); out("JPTIME", [i.published, articleOf(h, i.url).publishedAt]); }
const ji = await (await fetch("https://jewishinsider.com/feed/")).text();
for (const it of ji.split("<item>").slice(1, 23).filter((_, n) => n % 5 === 0)) {
  const link = it.match(/<link>([^<]+)/)![1], body = (it.match(/<content:encoded>([\s\S]*?)<\/content:encoded>/)?.[1] ?? "").replace(/<!\[CDATA\[|\]\]>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  const h = await (await fetch(link, { headers: { "User-Agent": "israelvotes.org public reference reader" } })).text();
  const probe = [...body.matchAll(/[A-Za-z ,]{40,}/g)].map((m) => m[0].trim()).filter((x) => h.includes(x)); const at = h.lastIndexOf(probe[Math.floor(probe.length / 2)] ?? "zzzz");
  const stack: string[] = []; for (const m of h.slice(0, Math.max(at, 0)).matchAll(/<(\/?)(div|section|article|main)\b([^>]*)>/g)) { if (m[1]) stack.pop(); else stack.push(m[2] + (m[3].match(/class="([^"]*)"/)?.[1] ?? "")); }
  out("JI", { link, feed: body.length, stack: stack.slice(-6) });
}
