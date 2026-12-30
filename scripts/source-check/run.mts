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
import { CAMPS, campRow, campVotes } from "../../lib/camps";
import { finalResult } from "../../lib/final-result";
import type { Places, VoteMapElection } from "../../lib/votemap";
import type { VoterTownsResponse } from "../../lib/voters";
import { readFileSync } from "node:fs";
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

  console.log("\n## 2026 town results on the site");
  try {
    const r = await fetch("https://www.israelvotes.org/api/voter-towns", { signal: AbortSignal.timeout(15000) });
    const towns = (await r.json()) as VoterTownsResponse;
    if (towns.state !== "ready") throw new Error(`town groups ${r.status}`);
    const pct = (n: number) => (n * 100).toFixed(1);
    for (const g of towns.groups)
      console.log(`${g.slug}: turnout ${g.turnout.map(pct).join(" to ")}; net/opp/arab ${g.blocs.map((b) => [b.net, b.opp, b.arab].map(pct).join("/")).join(" to ")}; ${g.top.map((l) => `${l.id} ${pct(l.share)}`).join(", ")}`);
  } catch (e) { problems.push(`The site's town groups are missing (${why(e)}).`); }
  try {
    const r = await fetch("https://www.israelvotes.org/api/vote-map/2026", { signal: AbortSignal.timeout(15000) });
    if (!r.ok) throw new Error(String(r.status));
    const map = (await r.json()) as VoteMapElection;
    const local = map.rows.reduce((n, row) => n + row[3], 0);
    console.log(`Vote map: ${map.rows.length} localities, ${map.national.valid} valid votes, ${map.envelopes.valid} in double envelopes`);
    if (local + map.envelopes.valid !== finalResult.valid) problems.push("The vote map's 2026 towns do not add up to the certified result.");
    const places = JSON.parse(readFileSync("public/vote-map/places.json", "utf8")) as Places;
    const v = campVotes(map, map.lists.map((l) => l.votes), map.national.valid)!;
    console.log(`Sides: ${CAMPS.map((c) => `${c} ${v[c]}`).join(", ")}, none ${v.none}`);
    for (const c of CAMPS) console.log(`${c}: ${map.rows.map((row) => ({ name: places[row[0]]?.[0] ?? row[0], n: campRow(map, row)?.[c] ?? 0 })).sort((a, b) => b.n - a.n).slice(0, 5).map((t) => `${t.name} ${t.n}`).join(", ")}`);
    for (const code of [2710, 7300, 1161, 6100, 4000, 5000]) { const row = map.rows.find((x) => x[0] === code)!; console.log(`${places[code][0]}: turnout ${((row[2] / row[1]) * 100).toFixed(1)}%`); }
  } catch (e) { problems.push(`The vote map has no 2026 results (${why(e)}).`); }
}
console.log(problems.length ? `\n## Needs attention\n${problems.map((p) => `- ${p}`).join("\n")}` : "\nAll checks passed.");
process.exit(problems.length ? 1 : 0);
