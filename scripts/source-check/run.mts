/**
 * Read-only check of the sources the automatic updates depend on: what the briefing can read, what the elections
 * committee and the Knesset publish, and (--live) whether the site's own record has kept up. No secrets, no model calls,
 * no writes. Prints status only, never article text. Exits 1 when something needs a person. Run by source-check.yml.
 */
import registry from "../../data/election-lifecycle-sources.json";
import { captureAcrossOutlets } from "../../lib/briefing-acquisition";
import { fetchPrimary, sourceRecord } from "../../lib/election-lifecycle/acquisition";
import { governmentsFormed } from "../../lib/election-lifecycle/knesset-government";
import { OFFICIAL_URLS, officialOptions, parseOfficialSeats } from "../../lib/election-lifecycle/official";
import { probeLifecycleSources } from "../../lib/election-lifecycle/probe";
import type { ElectionLifecycleSnapshot } from "../../lib/election-lifecycle/types";
import { FEEDS, fetchNews } from "../../lib/news";

const now = new Date().toISOString(), problems: string[] = [];
const why = (e: unknown) => (e instanceof Error ? e.message : String(e));

const news = await fetchNews({ sinceHours: 36 });
console.log(`## News at ${now}`);
for (const outlet of new Set(FEEDS.map((f) => f.outlet))) {
  const items = news.items.filter((i) => i.outlet === outlet);
  console.log(`${outlet}: ${items.length} headlines in 36 hours, newest ${items[0]?.published ?? "none"}${news.indexed.includes(outlet) ? " (from Bing's index)" : ""}`);
}
const reading = await captureAcrossOutlets(news.items);
console.log(JSON.stringify({ attempted: reading.attempted, captured: reading.articles.length, outlets: reading.outlets }));
// Two outlets are what lets a briefing corroborate a fact instead of only attributing it.
const readable = reading.outlets.filter((o) => o.captured).map((o) => o.outlet);
if (readable.length < 2) problems.push(`Only ${readable.length} news outlet(s) could be read for the briefing.`);

console.log("\n## Primary sources");
let official: ReturnType<typeof parseOfficialSeats> | null = null, formed: ReturnType<typeof governmentsFormed> | null = null;
for (const url of OFFICIAL_URLS)
  try {
    official = parseOfficialSeats(await fetchPrimary(url, [new URL(url).hostname]), officialOptions(now, url));
    console.log(`${url}: official result read, ${official.officialVotes?.valid} valid votes`);
  } catch (e) { console.log(`${url}: ${why(e)}`); }
if (!official) problems.push("The Central Elections Committee's official result could not be read.");
const register = registry.sources.find((s) => s.adapter === "knesset_prime_ministers")!;
try {
  const body = await fetchPrimary(register.index, register.hosts);
  formed = governmentsFormed(body, sourceRecord("check", register.publisher, register.index, "knesset", body, now), now);
  console.log(`Knesset register: ${formed.map((e) => e.evidenceQuote).join(" | ") || "no new government"}`);
} catch (e) { problems.push(`The Knesset's register of prime ministers could not be read (${why(e)}).`); }
for (const r of await probeLifecycleSources()) console.log(`${r.id}: ${r.available ? "readable" : r.reason}`);

if (process.argv.includes("--live")) {
  console.log("\n## Live record");
  try {
    const r = await fetch("https://www.israelvotes.org/api/election-lifecycle", { signal: AbortSignal.timeout(15000) });
    if (!r.ok) throw new Error(String(r.status));
    const live = (await r.json()) as ElectionLifecycleSnapshot;
    console.log(JSON.stringify({ seats: live.seatContext.seatStatus, formation: live.politics.formationState, checked: live.cadence?.lastSuccessfulAt }));
    if (official && live.seatContext.snapshotRevision !== official.snapshotRevision) problems.push("The site does not show the official result the committee has published.");
    const latest = formed?.at(-1);
    if (latest && !live.politics.events.some((e) => e.type === "government_formed" && e.person === latest.person && e.effectiveAt === latest.effectiveAt))
      problems.push(`The site's record does not have the government that took office on ${latest.effectiveAt}.`);
  } catch (e) { problems.push(`The site's record could not be read (${why(e)}).`); }
}
console.log(problems.length ? `\n## Needs attention\n${problems.map((p) => `- ${p}`).join("\n")}` : "\nAll checks passed.");
process.exit(problems.length ? 1 : 0);
