/**
 * The Knesset as it sits now, for the Coalition Builder: today's factions (data/government-in-office.json) as seats,
 * with the lists that split (B'Yachad, Religious Zionism–Zehut) shown as the factions they became, the government's real roles, and what became of
 * each recorded pledge. The official allocation by elected list stays in the seat contexts.
 */
import outcomesFile from "@/data/pledge-outcomes.json";
import { parties, pledgeRules } from "./data";
import { governmentInOffice as g, type GovSource, type Role } from "./government-in-office";
import type { RoleOverrides } from "./coalition-arrangement";
import type { Condition, Party, PledgeRule, Poll } from "./types";

export const SITTING_ID = "now";
/** The elected list whose profile a faction without its own uses. */
export const profileIdOf = (id: string) => g.factions.find((f) => f.id === id)?.partyId ?? id;

export const sittingParties: Party[] = g.factions.map((f) => {
  const list = parties.find((p) => p.id === f.partyId)!;
  // The pledge to govern without Arab parties was Bennett's own, so Yesh Atid does not carry its tag; the list's joint pledge has its own rule.
  const split = g.factions.filter((x) => x.partyId === list.id).length > 1;
  if (list.id === f.id) return split ? { ...list, name: f.name, short: f.name, leader: f.leader } : list;
  return { ...list, id: f.id, name: f.name, short: f.name, leader: f.leader, tags: f.id === "yesh-atid" ? list.tags.filter((t) => t !== "noArabPledge") : list.tags };
});

export const sittingPoll: Poll = {
  id: SITTING_ID, pollster: "Knesset factions today", firm: null, fieldwork: null, published: g.checked, via: null, url: g.factionsSources[0].url,
  n: null, margin: null, note: null, results: Object.fromEntries(g.factions.map((f) => [f.id, { seats: f.seats }])), combined: [],
};

/** The parties a poll's seats belong to: today's factions, or the lists that ran. */
export const rosterOf = (poll: { id: string }): Party[] => (poll.id === SITTING_ID ? sittingParties : parties);

const ids = (role: Role) => g.factions.filter((f) => f.role === role).map((f) => f.id);
export const sittingCabinet = ids("coalition");
export const sittingRoles: RoleOverrides = Object.fromEntries([...ids("support").map((id) => [id, "support"]), ...ids("abstained").map((id) => [id, "abstain"])]);
/** Today's factions in the order the builder groups them. */
export const sittingGroups: { role: Role; label: string; ids: string[] }[] = [
  { role: "coalition", label: "In the coalition", ids: ids("coalition") }, { role: "support", label: "Outside support", ids: ids("support") },
  { role: "abstained", label: "Abstained on December 10", ids: ids("abstained") }, { role: "opposition", label: "Opposition", ids: ids("opposition") },
];

/** B'Yachad's pledges, read for the factions it became: the list's promise binds both, Bennett's own words only him. */
const LIST_PLEDGES = new Set(["byachad-zionist-only"]);
function resplit(c: Condition, heirs: string[]): Condition {
  if ("all" in c) return { all: c.all.map((x) => resplit(x, heirs)) };
  if ("any" in c) return { any: c.any.map((x) => resplit(x, heirs)) };
  if ("cabinet" in c && c.cabinet === "byachad") return { any: heirs.map((cabinet) => ({ cabinet })) };
  if ("party" in c && c.party === "byachad") return { any: heirs.map((party) => ({ party })) };
  return c;
}
export const sittingRules: PledgeRule[] = pledgeRules.map((r) => ({ ...r, when: resplit(r.when, LIST_PLEDGES.has(r.id) ? ["yesh-atid", "bennett"] : ["bennett"]) }));

export type OutcomeStatus = "broken" | "tested" | "unmet" | "kept";
export type PledgeOutcome = { who: string; pledge: string; status: OutcomeStatus; text: string; sources: GovSource[] };
export const pledgeOutcomes = outcomesFile.outcomes as Record<string, PledgeOutcome>;
export const OUTCOME_LABEL: Record<OutcomeStatus, string> = { broken: "Broken", tested: "Tested", unmet: "Not met first", kept: "Kept so far" };
