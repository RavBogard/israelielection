/**
 * "Get to May 9": four decisions, a vote on the service law and a vote on the budget, on today's factions. The words,
 * sources and assumptions are in data/may-9-game.json; the rules are here. Everything is decided by arithmetic and stated
 * rules, never by chance, and nothing here is a forecast. A run is one letter per decision ("baaa").
 */
import data from "@/data/may-9-game.json";
import { budgetDeadline, countVotes, endings, voteUnits, DISSENTERS, type Count, type Vote } from "./government-endings";
import { governmentInOffice, type GovSource } from "./government-in-office";
import type { Lang } from "./i18n";
import { fillText, type PageText } from "./i18n/page-text-client";

const fillEnglish: PageText = (english, ...values) => fillText(english, values);

export type Basis = "signed" | "record" | "assumed";
export type SourceId = keyof typeof data.sources;
export type Option = { id: string; label: string; sub: string; result: string };
export type Step = { id: string; when: string; title: string; text: string; sources: SourceId[]; options: Option[] };
export type WhyId = keyof typeof data.why;
export type CostId = keyof typeof data.costs;
export const game = data as unknown as Omit<typeof data, "steps" | "sources" | "why"> & { steps: Step[]; sources: Record<SourceId, GovSource>; why: Record<WhyId, { basis: Basis; text: string; sources: SourceId[] }> };
export const STEPS = game.steps;
/** The early vote: the prime minister's reported target, Passover eve (data/government-endings.json, the budget lane). */
export const EARLY = endings.lanes.find((l) => l.id === "budget")!.steps.find((s) => s.date)!.date!;
export const DEADLINE = budgetDeadline;

/** `list` is the party whose colour the block wears. */
export type Unit = { id: string; name: string; seats: number; list: string };
const PEOPLE: Unit[] = [
  { id: "porush", name: "Porush and Stark", seats: 0, list: "utj" }, { id: "peretz", name: "Peretz", seats: 0, list: "yashar" }, { id: "sharabi", name: "Sharabi", seats: 0, list: "yb" },
].map((p) => ({ ...p, seats: endings.dissenters.filter((d) => d.faction === p.list).length }));
/** Today's Knesset in voting blocks: the factions, with the members who voted against their own government apart. */
export const UNITS: Unit[] = voteUnits().flatMap((u) => u.id === DISSENTERS ? PEOPLE : [{ ...u, list: governmentInOffice.factions.find((f) => f.id === u.id)!.partyId ?? u.id }]);

export type Stand = { vote: Vote; why: WhyId };
export type Stands = Record<string, Stand>;

/** A well-formed run, cut at the first letter that is no option; anything after a failed service law is dropped. */
export function cleanRun(run: string | null | undefined): string {
  let out = "";
  for (const [i, c] of [...(run ?? "")].entries()) {
    if (!STEPS[i]?.options.some((o) => o.id === c) || lawFails(out)) break;
    out += c;
  }
  return out;
}

/** What the reader's decisions so far amount to. A decision not yet made leaves things as they stood on December 10. */
function facts(run: string) {
  const [raam, couples, law, last] = [...run] as (string | undefined)[];
  const signedLaw = law === "a", toughLaw = law === "b";
  // UTJ is freed by a change to religion and state, by a law it did not agree to, or by opening the budget votes without one. Ra'am's entry
  // breaks its agreement too, unless it consents, and we assume it does only when it gets its law.
  const breach = couples === "b" || law === "b" || law === "c";
  const utjHasTerms = signedLaw && couples !== "b";
  const porushBack = last === "b" && utjHasTerms;
  const rebelsBack = last === "c" && raam !== "a" && (!signedLaw || raam === "c");
  return { raam, couples, law, last, signedLaw, toughLaw, breach, porushBack, rebelsBack };
}

/** How each block votes on the budget, and why. */
export function budgetStands(run: string): Stands {
  const f = facts(run), s = (vote: Vote, why: WhyId): Stand => ({ vote, why });
  const special: Stands = {
    yb: f.last === "d" ? s("against", "yb-out") : s("for", "partner"),
    utj: f.breach ? s("against", "utj-freed") : s("for", "utj-bound"),
    raam: f.raam === "a" ? s("for", "raam-in") : f.raam === "b" ? s("for", "raam-paid") : f.raam === "c" ? s("abstain", "raam-gone") : s("for", "raam-start"),
    jl: f.last === "d" ? s("for", "jl-paid") : s("abstain", "jl-abstain"),
    bennett: f.toughLaw && f.raam !== "a" ? s("for", "bennett-yes") : s("against", "bennett-no"),
    porush: f.porushBack ? s("for", "porush-yes") : s("against", "porush-no"),
    peretz: f.rebelsBack ? s("for", "rebel-yes") : s("against", "rebel-no"),
    sharabi: f.rebelsBack ? s("for", "rebel-yes") : s("against", "rebel-no"),
  };
  const coalition = new Set(governmentInOffice.factions.filter((x) => x.role === "coalition").map((x) => x.id));
  return Object.fromEntries(UNITS.map((u) => [u.id, special[u.id] ?? (coalition.has(u.id) ? s("for", "partner") : s("against", "against"))]));
}

/** How each block votes on the service law; null when the reader has put it off or not got there. */
export function lawVotes(run: string): Record<string, Vote> | null {
  const { law, raam } = facts(run);
  if (law !== "a" && law !== "b") return null;
  const signed = law === "a", yes = (x: boolean): Vote => (x ? "for" : "against");
  const special: Record<string, Vote> = { utj: yes(signed), porush: yes(signed), shas: yes(signed), bennett: yes(!signed), peretz: yes(!signed), sharabi: yes(!signed), raam: raam === "c" ? "abstain" : "for", jl: "abstain" };
  const stands = budgetStands("");
  return Object.fromEntries(UNITS.map((u) => [u.id, special[u.id] ?? stands[u.id].vote]));
}
const votesOf = (stands: Stands) => Object.fromEntries(Object.entries(stands).map(([k, v]) => [k, v.vote]));
const tally = (votes: Record<string, Vote>) => countVotes(votes, "majority-voting", UNITS);
export const lawCount = (run: string): Count | null => { const v = lawVotes(run); return v && tally(v); };
const lawFails = (run: string) => lawCount(run)?.passes === false;
export const budgetCount = (run: string): Count => tally(votesOf(budgetStands(run)));

export type Ending = { won: boolean; by: "budget" | "law"; count: Count; date: string };
/** How the run ends, or null while a decision is left. */
export function endingOf(run: string): Ending | null {
  if (lawFails(run)) return { won: false, by: "law", count: lawCount(run)!, date: DEADLINE };
  if (run.length < STEPS.length) return null;
  const count = budgetCount(run);
  return { won: count.passes, by: "budget", count, date: run[3] === "a" ? EARLY : DEADLINE };
}

/** The text shown after a decision: its own, or for the two rebel deals whether it worked. */
export function resultText(run: string): string {
  const f = facts(run), option = STEPS[run.length - 1].options.find((o) => o.id === run.at(-1))!;
  if (run.length === 4 && f.last === "b") return game.deals[f.porushBack ? "porush-yes" : "porush-no"];
  if (run.length === 4 && f.last === "c") return game.deals[f.rebelsBack ? "peretz-yes" : "peretz-no"];
  return option.result;
}

/** Promises given up and partners lost on the way. */
export function costsOf(run: string): CostId[] {
  const f = facts(run), out: CostId[] = [];
  if (f.raam === "a") out.push("raam-in");
  if (f.raam === "c") out.push("raam-gone");
  if (f.couples) out.push(f.couples === "a" ? "couples-held" : "couples-moved");
  if (f.law) out.push(f.law === "a" ? "law-signed" : f.law === "b" ? "law-tough" : "law-off");
  if (f.last === "d") out.push("yb-out");
  return out;
}

/** After a win: the blocks that could each have sunk it alone by voting against. The prime minister's own party is left out. */
export function sinkers(run: string): Unit[] {
  const c = budgetCount(run), stands = budgetStands(run), margin = c.for - c.against;
  if (!c.passes) return [];
  return UNITS.filter((u) => u.id !== "yashar" && stands[u.id].vote !== "against" && margin - u.seats * (stands[u.id].vote === "for" ? 2 : 1) <= 0);
}

export const PATH = "/coalition-builder/get-to-may-9";
/** The share card's languages. It cannot draw Arabic, Persian or Chinese, so those editions carry the English card. */
export type CardLang = "en" | "he" | "de" | "fr";
export const cardLang = (lang: Lang): CardLang => (lang === "he" || lang === "de" || lang === "fr" ? lang : "en");
export function cardPath(run: string, lang: Lang = "en"): string {
  const q = new URLSearchParams({ ...(run ? { run } : {}), ...(cardLang(lang) === "en" ? {} : { lang }) }).toString();
  return `/api/card/may-9${q ? `?${q}` : ""}`;
}
const HEADLINES = { won: "I got to May 9", lost: "I didn't get to May 9" };
const SCORES = { won: "The budget passed, {0} votes to {1}.", budget: "The budget failed, {0} votes to {1}.", law: "The service law failed, {0} votes to {1}." };
/** For the dictionary the server hands the game. */
export const RESULT_STRINGS = [...Object.values(HEADLINES), ...Object.values(SCORES)];
/** The headline a share card and a link preview carry: in the first person, so that no one can take a player's result for news. */
export function headline(run: string, t: PageText = fillEnglish): string {
  const e = endingOf(run);
  return t(!e ? game.title : e.won ? HEADLINES.won : HEADLINES.lost);
}
export const scoreLine = (e: Ending, t: PageText = fillEnglish): string => t(SCORES[e.won ? "won" : e.by], e.count.for, e.count.against);
