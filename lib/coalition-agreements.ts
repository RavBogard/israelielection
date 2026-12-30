/**
 * The coalition agreements, from data/coalition-agreements.json: what each clause says, where the agreements disagree,
 * and whether each dated promise has been kept. A promise already dated in data/government-in-office.json is named here
 * by `step` (that record's title), so its date and source live in one place;
 * the grade, which that record does not carry, lives here.
 */
import data from "@/data/coalition-agreements.json";
import type { IssueSlug } from "./articles";
import { addDays } from "./formation";
import { governmentInOffice, type GovSource } from "./government-in-office";

export type DocId = "main" | "utj" | "dem" | "yb" | "ya" | "lines";
export type Ref = { doc: DocId; n: string };
export type AgreementDoc = { id: DocId; name: string; short: string; parties: string; url: string; note: string };
export type Clause = { id: string; topic: string; title: string; refs: Ref[]; text: string; he?: string; issues: IssueSlug[]; sources: GovSource[] };
/** How far a promise has got, most complete first. The page prints what each grade means. */
export const GRADES = ["done", "partly", "begun", "none", "missed"] as const;
export type Grade = (typeof GRADES)[number];
type RawPromise = {
  id: string; refs: Ref[]; grade: Grade;
  /** Title of the entry in government-in-office.json that carries this promise's date and source. */
  step?: string; note?: string; noteSource?: GovSource;
  title?: string; text?: string; source?: GovSource;
  /** A fixed date, or days counted from the swearing-in. */
  date?: string; days?: number;
  /** The ministry it falls to (an id in data/knesset-posts.json): set only when the agreement names it or the subject is plainly its own. */
  ministry?: number;
};
export type Promised = { id: string; refs: Ref[]; title: string; text: string; /** The sentences `text` joins, each with its own translation. */ texts: string[]; date: string; grade: Grade; sources: GovSource[]; ministry?: number };
type Side = { ref: Ref; text: string };
export type Agreements = {
  checked: string; electionId: string; title: string; standfirst: string;
  /** What the page rests on, shown under its opening figure. */
  basis: string;
  /** What each grade means, in words a reader can check a count against. */
  grades: Record<Grade, { name: string; rule: string }>;
  docs: AgreementDoc[]; topics: { id: string; name: string }[]; clauses: Clause[]; commitments: RawPromise[];
  conflicts: { title: string; a: Side; b: Side }[]; conflictsSource: GovSource;
  ladder: { trigger: string; refs: Ref[]; steps: { after: number; title: string; text: string }[]; extension: string };
  limits: string[];
};

export const agreements = data as Agreements;

export const docOf = (id: DocId) => agreements.docs.find((d) => d.id === id)!;

function resolve(p: RawPromise): Promised {
  const extra = p.noteSource ? [p.noteSource] : [];
  if (p.step) {
    const step = governmentInOffice.dates.find((d) => d.title === p.step);
    if (!step) throw new Error(`coalition-agreements.json: no dated step "${p.step}" in government-in-office.json`);
    return { id: p.id, refs: p.refs, ministry: p.ministry, title: step.title, text: p.note ? `${step.text} ${p.note}` : step.text, texts: p.note ? [step.text, p.note] : [step.text], date: step.date, grade: p.grade, sources: [step.source, ...extra] };
  }
  return { id: p.id, refs: p.refs, ministry: p.ministry, title: p.title!, text: p.text!, texts: [p.text!], date: p.date ?? addDays(governmentInOffice.sworn, p.days!), grade: p.grade, sources: p.source ? [p.source] : [] };
}

/** Every dated promise, in date order. */
export const promises: Promised[] = agreements.commitments.map(resolve).sort((a, b) => a.date.localeCompare(b.date));

/** A promise's grade on a day. One that fell due after the last check is "passed": never assumed kept or broken. */
export const promiseState = (p: Pick<Promised, "grade" | "date">, today: string, checked = agreements.checked): Grade | "passed" =>
  p.grade !== "done" && p.grade !== "missed" && p.date < today && p.date >= checked ? "passed" : p.grade;

/** The dates UTJ's penalty steps would start if the promise that triggers them is not kept. */
export const ladderSteps = () => {
  const due = promises.find((p) => p.id === agreements.ladder.trigger)!.date;
  return agreements.ladder.steps.map((s) => ({ ...s, date: addDays(due, s.after) }));
};

/** The legal last day to pass the budget, from the government record. */
export const budgetDeadline = () => governmentInOffice.dates.find((d) => d.id === "budget")!.date;

export const clausesFor = (issue: IssueSlug) => agreements.clauses.filter((c) => c.issues.includes(issue));

/** Which agreements each governing list signed, main agreement first; UTJ signed only its own with Yashar!. */
export const SIGNED: Record<string, DocId[]> = {
  yashar: ["main", "utj", "dem", "yb", "ya"], byachad: ["main", "ya"], dem: ["main", "dem"], yb: ["main", "yb"], utj: ["utj"],
};
/** Records what the cabinet did after the signing, so it is not a promise any party signed. */
const AFTER_SIGNING = ["service-cabinet"];
/** The clauses on one issue in the agreements a list signed, each with only the references that list is bound by. */
export const signedClauses = (party: string, issue: IssueSlug): Clause[] =>
  clausesFor(issue).filter((c) => !AFTER_SIGNING.includes(c.id))
    .map((c) => ({ ...c, refs: c.refs.filter((r) => SIGNED[party]?.includes(r.doc)) }))
    .filter((c) => c.refs.length > 0);
