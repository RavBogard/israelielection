/**
 * The coalition agreements, from data/coalition-agreements.json: what each clause says, where the agreements disagree,
 * and whether each dated promise has been kept. A promise already dated in data/government-in-office.json is named here
 * by `step` (that record's title), so its date, status and source live in one place.
 */
import data from "@/data/coalition-agreements.json";
import type { IssueSlug } from "./articles";
import { addDays } from "./formation";
import { governmentInOffice, type GovSource } from "./government-in-office";

export type DocId = "main" | "utj" | "dem" | "yb" | "ya" | "lines";
export type Ref = { doc: DocId; n: string };
export type AgreementDoc = { id: DocId; name: string; short: string; parties: string; url: string; note: string };
export type Clause = { id: string; topic: string; title: string; refs: Ref[]; text: string; he?: string; issues: IssueSlug[]; sources: GovSource[] };
/** "late": done, but after its deadline. */
export type PromiseStatus = "done" | "late" | "missed" | "ahead";
type RawPromise = {
  id: string; refs: Ref[];
  /** Title of the entry in government-in-office.json that carries this promise's date, status and source. */
  step?: string; note?: string; noteSource?: GovSource;
  title?: string; text?: string; status?: PromiseStatus; source?: GovSource;
  /** A fixed date, or days counted from the swearing-in. */
  date?: string; days?: number;
};
export type Promised = { id: string; refs: Ref[]; title: string; text: string; /** The sentences `text` joins, each with its own translation. */ texts: string[]; date: string; status: PromiseStatus; sources: GovSource[] };
type Side = { ref: Ref; text: string };
export type Agreements = {
  checked: string; electionId: string; title: string; standfirst: string;
  /** What the page rests on, shown under its opening figure. */
  basis: string;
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
    return { id: p.id, refs: p.refs, title: step.title, text: p.note ? `${step.text} ${p.note}` : step.text, texts: p.note ? [step.text, p.note] : [step.text], date: step.date, status: step.status, sources: [step.source, ...extra] };
  }
  return { id: p.id, refs: p.refs, title: p.title!, text: p.text!, texts: [p.text!], date: p.date ?? addDays(governmentInOffice.sworn, p.days!), status: p.status!, sources: p.source ? [p.source] : [] };
}

/** Every dated promise, in date order. */
export const promises: Promised[] = agreements.commitments.map(resolve).sort((a, b) => a.date.localeCompare(b.date));

/** A promise's state on a day: one whose date has gone by without a check is "passed", never assumed kept or broken. */
export const promiseState = (p: Pick<Promised, "status" | "date">, today: string): PromiseStatus | "passed" =>
  p.status === "ahead" && p.date < today ? "passed" : p.status;

/** The dates UTJ's penalty steps would start if the promise that triggers them is not kept. */
export const ladderSteps = () => {
  const due = promises.find((p) => p.id === agreements.ladder.trigger)!.date;
  return agreements.ladder.steps.map((s) => ({ ...s, date: addDays(due, s.after) }));
};

/** The legal last day to pass the budget, from the government record. */
export const budgetDeadline = () => governmentInOffice.dates.find((d) => d.id === "budget")!.date;

export const clausesFor = (issue: IssueSlug) => agreements.clauses.filter((c) => c.issues.includes(issue));
