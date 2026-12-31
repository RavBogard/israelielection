import type { Vote } from "@/lib/government-endings";
import type { HallData, HallIssue, Stop } from "./build";

/**
 * The address of every moment the 120 seats can show, so that a reader can send the one they are looking at:
 * /seats/2021-06-13, /seats/raam-decision-sits-out, /seats/civil-marriage-signed. Links live in other people's chats for
 * years, so a name below never changes and is never reused; a retitled moment keeps its address. Used by the page, the
 * preview picture and the browser (components/hall/engine.js), so nothing here may load data.
 */
export type Moment = { stop: Stop; issue: HallIssue | null; signed: boolean; /** Which answer of a turning point is shown; -1 for a reader's own mix. */ branch: number };
type Shown = Pick<HallData, "stops" | "issues">;

/** Moments not named by their date: one dated only by its month, a second one on the same day, the dates ahead, and the issues. */
const NAMES: Record<string, string> = {
  g2006b: "2006-11", v46960: "2026-12-21-war-damage", "f-ahead": "turning-points", "f-any": "any-day", "f-raam": "raam-decision", "f-law": "draft-law", "f-budget": "budget-deadline", "f-empty": "no-budget", "call-draft-law": "draft-law-vote", "call-budget": "budget-vote",
  "i-draft": "yeshiva-draft", "i-inquiry": "october-7-inquiry", "i-marriage": "civil-marriage", "i-westbank": "west-bank",
};
/** The two answers of each turning point, in the order lib/hall/build.ts gives them. */
const ANSWERS: Record<string, [string, string]> = { "f-any": ["utj-joins", "raam-joins"], "f-raam": ["stays", "sits-out"], "f-law": ["utj-stays", "utj-votes-no"], "f-budget": ["both-stay", "both-turn"] };
const SIGNED = "-signed";

/** Null for today, which is the home page itself. */
export function momentSlug({ stop, issue, signed, branch }: Moment): string | null {
  if (issue) return NAMES[issue.id] + (signed ? SIGNED : "");
  if (stop.kind === "now") return null;
  const name = NAMES[stop.id] ?? stop.date;
  return stop.kind === "what" && branch >= 0 && branch !== stop.start ? `${name}-${ANSWERS[stop.id][branch]}` : name;
}
export function moments({ stops, issues }: Shown): Moment[] {
  const now = stops.find((s) => s.kind === "now")!;
  return [
    ...stops.filter((s) => s !== now).flatMap((stop) => (stop.forks ?? [null]).map((_, i) => ({ stop, issue: null, signed: false, branch: stop.forks ? i : 0 }))),
    ...issues.flatMap((issue) => [false, true].map((signed) => ({ stop: now, issue, signed, branch: 0 }))),
  ];
}
export const findMoment = (data: Shown, slug: string): Moment | null => moments(data).find((m) => momentSlug(m) === slug) ?? null;
/** A date ahead that has passed leaves the record, but its links are still out there. */
export const isRetired = (slug: string) => Object.entries(ANSWERS).some(([id, a]) => a.some((x) => slug === `${NAMES[id]}-${x}`)) || Object.values(NAMES).includes(slug);

/** The words over the seats at a moment, as the page itself puts them. */
export function momentWords(data: Pick<HallData, "words">, { stop, issue, signed, branch }: Moment): { when: string; title: string; text: string } {
  if (issue) return { when: signed ? data.words.signedTab : data.words.said, title: issue.ask, text: signed ? issue.signed : issue.said };
  return { when: stop.when, title: stop.t, text: [stop.s, stop.forks?.[branch]?.text].filter(Boolean).join(" ") };
}

/** A reader's own mix of votes, as the part of it that differs from where the question starts: "raam.abstain~utj.against". */
export const mixQuery = (base: Record<string, Vote>, side: Record<string, Vote>) => Object.keys(side).filter((u) => side[u] !== base[u]).map((u) => `${u}.${side[u]}`).join("~");
export function readMix(base: Record<string, Vote>, query: string | null): Record<string, Vote> | null {
  const change = (query ?? "").split("~").map((x) => x.split(".")).filter(([u, v]) => Object.hasOwn(base, u) && ["for", "against", "abstain"].includes(v));
  return change.length ? { ...base, ...(Object.fromEntries(change) as Record<string, Vote>) } : null;
}
