/** Refreshes data/knesset-members.json and data/knesset-votes.json from the Knesset's open data feed. Writes nothing if any check fails. */
import { appendFileSync, readFileSync, writeFileSync } from "node:fs";
import type { Member, PlenumVote } from "../../lib/knesset";
import { readMembers, readVotes } from "../../lib/knesset-feed";

const MEMBERS = "data/knesset-members.json", VOTES = "data/knesset-votes.json";
const m = JSON.parse(readFileSync(MEMBERS, "utf8")) as { checked: string; electionId: string; members: Member[] };
const v = JSON.parse(readFileSync(VOTES, "utf8")) as { checked: string; electionId: string; since: string; detailVotes: number; votes: PlenumVote[] };
const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jerusalem" }).format(new Date());

const members = await readMembers(m.members, Number(m.electionId.split("-").at(-1)));
const { votes, detailVotes } = await readVotes(v.since, members, v.votes);
const changed = JSON.stringify([members, votes, detailVotes]) !== JSON.stringify([m.members, v.votes, v.detailVotes]);
const file = (head: Record<string, unknown>, key: string, rows: unknown[]) =>
  `{\n${Object.entries(head).map(([k, x]) => `  ${JSON.stringify(k)}: ${JSON.stringify(x)},\n`).join("")}  "${key}": [\n${rows.map((r) => `    ${JSON.stringify(r)}`).join(",\n")}\n  ]\n}\n`;
if (changed) {
  writeFileSync(MEMBERS, file({ checked: today, electionId: m.electionId }, "members", members));
  writeFileSync(VOTES, file({ checked: today, electionId: v.electionId, since: v.since, detailVotes }, "votes", votes));
}
console.log(changed ? `Saved ${votes.length} votes (${votes.length - v.votes.length} new) and ${detailVotes} left out.` : "No change.");
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `changed=${changed}\n`);
