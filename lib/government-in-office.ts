/**
 * The government in office, from data/government-in-office.json: a hand-checked, dated record of the factions as they
 * sit now, the coalition agreements' deadlines, the disputes between partners and the legal ways the government could
 * end. It carries no odds (PRODUCT.md). Seats are today's factions, not the lists elected, so they differ from the
 * official allocation wherever a list has split.
 */
import data from "@/data/government-in-office.json";
import { MAJORITY } from "./coalition";

export type GovSource = { name: string; date: string | null; url: string };
export type Role = "coalition" | "support" | "abstained" | "opposition";
export type Faction = { id: string; name: string; seats: number; role: Role; leader: string; note: string; partyId: string | null; bloc: string };
export type DatedStep = {
  /** Set only on a step another page reads by name ("budget": the home page's deadline line). */
  id?: string;
  date: string; title: string; text: string;
  /** "missed": the date passed without the step being reported done. */
  status: "done" | "missed" | "ahead";
  /** "law": set by statute; "agreement": counted from the swearing-in; "reported": known only from press reports. */
  basis: "law" | "agreement" | "reported";
  approx?: boolean; source: GovSource;
  /** A second document the text leans on, such as the agreement that sets the penalty. */
  also?: GovSource;
};
export type GovernmentInOffice = {
  checked: string; electionId: string; sworn: string; pm: string; title: string; standfirst: string;
  vote: { for: number; against: number; abstained: number; absent: number; note: string; source: GovSource };
  factions: Faction[]; factionsSources: GovSource[];
  tensions: { id: string; title: string; between: string; text: string; sources: GovSource[] }[];
  exits: { id: string; title: string; need: string; text: string; sources: GovSource[] }[];
  dates: DatedStep[];
  promises: { topic: string; text: string; source: GovSource }[];
};

export const governmentInOffice = data as GovernmentInOffice;

export const ROLES: readonly Role[] = ["coalition", "support", "abstained", "opposition"];

export const seatsOf = (role: Role, g: GovernmentInOffice = governmentInOffice) =>
  g.factions.filter((f) => f.role === role).reduce((n, f) => n + f.seats, 0);

/** Seats the coalition lacks for an absolute majority; 0 once it has one. */
export const shortOfMajority = (g: GovernmentInOffice = governmentInOffice) => Math.max(0, MAJORITY - seatsOf("coalition", g));

/** A step's state on a given day: an "ahead" step whose date has passed is unchecked, never assumed done or missed. */
export const stepState = (s: DatedStep, today: string): DatedStep["status"] | "passed" =>
  s.status === "ahead" && s.date < today ? "passed" : s.status;
