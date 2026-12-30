/**
 * What each profiled party is doing now, from data/party-roles.json: its standing, the offices its members hold and
 * what became of its campaign pledges. Hand-checked and dated. Current seats and leaders are not repeated there: they
 * come from data/government-in-office.json, and the seats won from data/final-result.json.
 */
import rolesJson from "@/data/party-roles.json";
import oppositionJson from "@/data/opposition.json";
import { finalResult } from "./final-result";
import { governmentInOffice, type Faction, type GovSource } from "./government-in-office";
import { currentElection } from "./political-record/elections";

/** "unmet": the party wanted it and did not get it. "open": untested, or still being argued over. */
export type Outcome = "kept" | "partly" | "dropped" | "unmet" | "open";
export type Pledge = {
  text: string;
  /** Who said it, where and when. */
  said: string; saidUrl: string | null;
  outcome: Outcome;
  /** Replaces the outcome's usual word where that word alone would mislead ("Blocked for now"). */
  label?: string;
  /** The Coalition Builder rule (data/pledge-rules.json) for the same pledge, and the pledge in a few words for its list. */
  rule?: string; short?: string;
  what: string; sources: GovSource[];
};
export type PartyRole = { status: string; now: string; posts: { title: string; person: string }[]; sources: GovSource[]; pledges: Pledge[] };

export const OUTCOMES: readonly Outcome[] = ["kept", "partly", "dropped", "unmet", "open"];
export const OUTCOME_LABEL: Record<Outcome, string> = { kept: "Kept", partly: "Partly kept", dropped: "Dropped", unmet: "Did not happen", open: "Not settled" };

export const partyRoles = rolesJson as { checked: string; electionId: string; parties: Record<string, PartyRole> };

/** The record serves one election; the next edition's profiles must not show it. */
const current = () => partyRoles.electionId === currentElection().id && governmentInOffice.electionId === currentElection().id;

/** Factions that grew out of a list, largest first (B'Yachad's list is now Yesh Atid and Naftali Bennett). */
export const factionsOf = (partyId: string): Faction[] => governmentInOffice.factions.filter((f) => f.partyId === partyId).sort((a, b) => b.seats - a.seats);

export type PartyNow = PartyRole & { checked: string; seats: number; elected: number; factions: Faction[] };
export function partyNow(partyId: string): PartyNow | null {
  const role = current() ? partyRoles.parties[partyId] : undefined;
  if (!role) return null;
  const factions = factionsOf(partyId);
  return { ...role, checked: partyRoles.checked, factions, seats: factions.reduce((n, f) => n + f.seats, 0), elected: finalResult.lists.find((l) => l.id === partyId)?.seats ?? 0 };
}

/** "with": the vote helped Netanyahu's side; "against": it helped Eisenkot's; "neither": abstained or took no part. */
export type Side = "with" | "against" | "neither";
export type Camp = { id: string; name: string; factions: string[]; wants: string; text: string; sources: GovSource[] };
export type OppositionVote = { id: string; date: string; title: string; result: string; cells: Record<string, [Side, string]>; note?: string; source: GovSource };
export type Opposition = {
  checked: string; electionId: string; standfirst: string; camps: Camp[]; votes: OppositionVote[];
  math: { text: string; parts: { label: string; seats: number }[]; sources: GovSource[] };
  rifts: { id: string; title: string; between: string; text: string; sources: GovSource[] }[];
  posts: { text: string; sources: GovSource[] };
};
export const opposition = oppositionJson as unknown as Opposition;
export const campFactions = (c: Camp): Faction[] => governmentInOffice.factions.filter((f) => c.factions.includes(f.id));
export const campSeats = (c: Camp): number => campFactions(c).reduce((n, f) => n + f.seats, 0);
