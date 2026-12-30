const ua = { "User-Agent": "Mozilla/5.0 (compatible; IsraeliElection lifecycle; +https://www.israelvotes.org)" };
const get = async (u: string, h: Record<string,string> = {}) => { try { const r = await fetch(u, { headers: { ...ua, ...h }, signal: AbortSignal.timeout(12000) }); return { s: r.status, u: r.url, t: await r.text(), ct: r.headers.get("content-type") }; } catch (e) { return { s: 0, u, t: String(e), ct: "" }; } };
const text = (h: string) => h.replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
import { htmlTables } from "../../lib/election-lifecycle/html";
const jobs: [string, () => Promise<string>][] = [
 ["CEC", async () => { const r = await get("https://votes26.bechirot.gov.il/nationalresults"); const hs = [...r.t.matchAll(/<(h[1-6]|span|strong|p|div)\b[^>]*>([^<]{4,300})<\/\1>/gi)].map((m) => m[1] + ":" + text(m[2])).filter((s) => /תוצאות|רשמי|סופי|פורסמ|לכנסת|2026|נכון/.test(s)); const t = htmlTables(r.t); return JSON.stringify([...new Set(hs)].slice(0, 40), null, 1) + "\nTABLES " + t.map((x) => JSON.stringify(x.slice(0, 18)).slice(0, 2500)).join("\n") + "\nTEXT " + text(r.t).slice(0, 1500) + "\nLINKS " + [...r.t.matchAll(/href="([^"]+)"/g)].map((m) => m[1]).filter((x) => /pdf|result|yalkut|file/i.test(x)).slice(0, 20).join(" "); }],
 ["KNESSET shell", async () => (await get("https://main.knesset.gov.il/EN/mk/government/Pages/governments.aspx")).t.slice(0, 600)],
 ["democrats", async () => (await get("https://democrats.org.il/media/")).t],
 ["yashar", async () => text((await get("https://yasharwitheisenkot.com/")).t).slice(0, 400)],
 ...["https://knesset.gov.il/OdataV4/ParliamentInfo/$metadata",
  "https://knesset.gov.il/OdataV4/ParliamentInfo/KNS_PersonToPosition?$filter=GovernmentNum%20ge%2038&$top=60&$expand=KNS_Person",
  "https://knesset.gov.il/OdataV4/ParliamentInfo/KNS_PersonToPosition?$filter=PositionID%20eq%2045&$orderby=StartDate%20desc&$top=3&$expand=KNS_Person",
  "https://knesset.gov.il/OdataV4/ParliamentInfo/KNS_Position?$top=100",
  "https://knesset.gov.il/OdataV4/ParliamentInfo/KNS_Faction?$filter=KnessetNum%20eq%2026",
  "https://knesset.gov.il/Odata/ParliamentInfo.svc/KNS_PersonToPosition()?$filter=GovernmentNum%20ge%2038&$top=40&$format=json",
 ].map((u): [string, () => Promise<string>] => ["ODATA " + u.slice(50), async () => { const r = await get(u, { Accept: u.includes("$metadata") ? "application/xml" : "application/json" }); const t = u.includes("$metadata") ? (r.t.match(/<EntityType Name="KNS_(?:PersonToPosition|Faction|Position|Person)"[\s\S]*?<\/EntityType>/g) ?? [r.t.slice(0, 500)]).join("\n") : r.t; return `${r.s} ${r.ct} len=${r.t.length}\n${t.slice(0, 9000)}`; }]),
 ...["rssfeedsisraelnews.aspx", "rssfeedsfrontpage.aspx", "rssfeedspolitics", "rssfeedisraelpolitics", "rssfeedsheadlines.aspx", "israel-news-rss"].map((p): [string, () => Promise<string>] => ["JPOST " + p, async () => { const r = await get("https://www.jpost.com/rss/" + p); const d = [...r.t.matchAll(/<pubDate>([^<]+)/g)].map((m) => m[1]); return `${r.s} ${r.u} items=${d.length} ${d.slice(0, 3).join(" | ")} ${[...r.t.matchAll(/<title>([\s\S]*?)<\/title>/g)].slice(0, 5).map((m) => m[1].trim()).join(" / ")}`; }]),
 ["JPOST rss index", async () => { const r = await get("https://www.jpost.com/rss"); return r.s + " " + [...new Set([...r.t.matchAll(/https?:\/\/[^"'\s]*rss\/[^"'\s<]+/gi)].map((m) => m[0]))].join("\n"); }],
 ["JI", async () => { const f = await get("https://jewishinsider.com/feed/"); const u = f.t.match(/<item>[\s\S]*?<link>([^<]+)/)?.[1] ?? ""; const r = await get(u); const enc = f.t.match(/<content:encoded>([\s\S]*?)<\/content:encoded>/)?.[1] ?? ""; return u + " classes=" + [...new Set([...r.t.matchAll(/<(article|main|section|div)\b[^>]*class="([^"]*(?:content|article|post|story|body)[^"]*)"/gi)].map((m) => m[1] + "." + m[2]))].slice(0, 60).join(" || ") + "\narticles=" + (r.t.match(/<article\b[^>]*>/g) ?? []).slice(0, 10).join("\n") + "\nfeedbody=" + text(enc).length + " ld=" + [...r.t.matchAll(/"@type":\s*"([^"]+)"/g)].map((m) => m[1]).join(","); }],
];
const out = await Promise.all(jobs.map(async ([n, f]) => { try { return `### ${n}\n${await f()}`; } catch (e) { return `### ${n}\n${e}`; } }));
console.log(out.join("\n"));
