// Runs before `next build` / `next dev`: gathers data/briefings/YYYY-MM-DD.json into one
// generated file the site imports. Deleting a day's file (the kill switch) drops it on the next build.
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { holds, load } from "./weekly-gate.mjs";

const dir = "data/briefings";
const days = readdirSync(dir).filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f)).sort().reverse();
const all = days.slice(0, 60).map((f) => JSON.parse(readFileSync(`${dir}/${f}`, "utf8")));
writeFileSync(`${dir}/_index.json`, JSON.stringify(all) + "\n");
console.log(`briefings index: ${all.length}`);

// Days the job ran but published nothing (sources not verified). Only days newer than the newest briefing matter to readers.
const sdir = `${dir}/suppressed`;
const have = new Set(all.map((b) => b.date));
const suppressed = existsSync(sdir)
  ? readdirSync(sdir).filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f)).sort().reverse().slice(0, 14)
      .map((f) => JSON.parse(readFileSync(`${sdir}/${f}`, "utf8"))).filter((x) => !have.has(x.date)).map(({ date, checkedAt }) => ({ date, checkedAt }))
  : [];
// The weekly summary: an issue approved by hand, or one that passes every check in weekly-gate.mjs. A held issue stays off
// the site, and the one before it stays up. WEEKLY_DRAFTS=1 also shows drafts, for a preview on one's own machine.
const data = load();
const shown = (w) => {
  if (w.approved || process.env.WEEKLY_DRAFTS === "1") return true;
  const why = holds(w, ...data);
  if (why.length) console.warn(`weekly summary ${w.date} held back:\n${why.map((x) => `- ${x}`).join("\n")}`);
  return !why.length;
};
const wdir = "data/weekly";
const issues = readdirSync(wdir).filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f)).sort().reverse()
  .map((f) => JSON.parse(readFileSync(`${wdir}/${f}`, "utf8"))).filter(shown);
writeFileSync(`${wdir}/_index.json`, JSON.stringify(issues) + "\n");
console.log(`weekly summaries: ${issues.length}`);
writeFileSync(`${dir}/_suppressed.json`, JSON.stringify(suppressed) + "\n");
