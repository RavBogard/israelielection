/** Refreshes data/knesset-posts.json (offices and committee seats) from the Knesset's open data feed. Writes nothing if any check fails. */
import { readFileSync, writeFileSync } from "node:fs";
import type { Member } from "../../lib/knesset";
import type { KnessetPosts } from "../../lib/knesset-posts";
import { readPosts } from "../../lib/knesset-posts-feed";

const FILE = "data/knesset-posts.json";
const { members, electionId } = JSON.parse(readFileSync("data/knesset-members.json", "utf8")) as { members: Member[]; electionId: string };
const saved = JSON.parse(readFileSync(FILE, "utf8")) as KnessetPosts;
const next = await readPosts(saved, members, Number(electionId.split("-").at(-1)));
if (JSON.stringify(next) === JSON.stringify(saved)) console.log("No change.");
else {
  next.checked = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jerusalem" }).format(new Date());
  // One row a line, so a change of one seat is a change of one line.
  const lines = Object.entries(next).map(([k, v]) => `  ${JSON.stringify(k)}: ${Array.isArray(v) ? `[\n${v.map((r) => `    ${JSON.stringify(r)}`).join(",\n")}\n  ]` : JSON.stringify(v)}`);
  writeFileSync(FILE, `{\n${lines.join(",\n")}\n}\n`);
  console.log(`Saved ${next.offices.length} offices and ${next.seats.length} committee seats.`);
}
