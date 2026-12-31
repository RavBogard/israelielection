/**
 * Tells Bing, and the engines it shares with, which pages changed (https://www.indexnow.org). Only addresses already in
 * the public sitemap are sent. Every day: pages dated since yesterday. With --all: every page, and the English addresses
 * that now redirect, for a redesign. Member pages are left out of the daily list, because their date moves with every
 * day's vote check. The key is public by design: the file in public/ proves that the sender runs the site.
 */
import { readdirSync, readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export const HOST = "www.israelvotes.org";
const root = new URL("../../", import.meta.url);

export function key() {
  const files = readdirSync(new URL("public/", root)).filter((f) => /^[0-9a-f]{32}\.txt$/.test(f));
  if (files.length !== 1) throw new Error(`Expected one key file in public/, found ${files.length}`);
  return files[0].slice(0, -4);
}

/** The addresses to send: those dated on or after `since`, or all of them when `since` is null. */
export function changed(xml, since) {
  return [...xml.matchAll(/<url>(.*?)<\/url>/gs)].flatMap(([, entry]) => {
    const loc = /<loc>(.*?)<\/loc>/.exec(entry)?.[1], date = /<lastmod>(\d{4}-\d{2}-\d{2})/.exec(entry)?.[1];
    if (!loc || new URL(loc).host !== HOST) return [];
    return since === null || (date && date >= since && !loc.includes("/parliament/")) ? [loc] : [];
  });
}

/** Old addresses in lib/folds.ts, read as text so this runs without a build. */
export const folded = () => [...readFileSync(new URL("lib/folds.ts", root), "utf8").split("};")[0].matchAll(/^ {2}"(\/[^"]+)":/gm)].map((m) => `https://${HOST}${m[1]}`);

async function main() {
  const all = process.argv.includes("--all"), dry = process.argv.includes("--dry-run");
  const live = await fetch(`https://${HOST}/${key()}.txt`);
  if (!dry && (!live.ok || (await live.text()).trim() !== key())) throw new Error("The key file is not on the live site yet");
  const res = await fetch(`https://${HOST}/sitemap.xml`);
  if (!res.ok) throw new Error(`Sitemap answered ${res.status}`);
  const urlList = [...changed(await res.text(), all ? null : new Date(Date.now() - 864e5).toISOString().slice(0, 10)), ...(all ? folded() : [])];
  console.log(`${urlList.length} addresses`, urlList.slice(0, 5));
  if (dry || !urlList.length) return;
  const sent = await fetch("https://api.indexnow.org/indexnow", { method: "POST", headers: { "Content-Type": "application/json; charset=utf-8" }, body: JSON.stringify({ host: HOST, key: key(), urlList }) });
  console.log(`IndexNow answered ${sent.status}`, await sent.text());
  if (![200, 202].includes(sent.status)) process.exit(1);
}
if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) await main();
