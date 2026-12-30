import Link from "next/link";
import { agreements as a, budgetDeadline, clausesFor, docOf, GRADES, ladderSteps, promises, promiseState, type Grade, type Ref } from "@/lib/coalition-agreements";
import type { IssueSlug } from "@/lib/articles";
import { mediumDate, shortDate } from "@/lib/format";
import type { GovSource } from "@/lib/government-in-office";
import { israelDate } from "@/lib/home-since";
import "./agreements.css";

type State = Grade | "passed";
const ORDER: State[] = ["done", "partly", "begun", "none", "missed", "passed"];
const MARK: Record<State, string> = { done: "✓", partly: "", begun: "", none: "", missed: "✕", passed: "?" };
const gradeOf = (s: State) => (s === "passed" ? { name: "Date passed", rule: "It fell due after our last check, so we have not graded it." } : a.grades[s]);

/** A left-to-right mark after each Hebrew letter keeps "5(א)–(ב)" in reading order inside English. */
const ltrClause = (n: string) => n.replace(/[\u05d0-\u05ea]+/g, "$&\u200e");

/** "Main agreement 12(ז)", linked to the Hebrew document. */
function Refs({ refs }: { refs: Ref[] }) {
  return <>{refs.map((r, i) => <span key={r.doc + r.n}>{i > 0 && "; "}<a href={docOf(r.doc).url}>{docOf(r.doc).short}</a> <bdi dir="ltr">{ltrClause(r.n)}</bdi></span>)}</>;
}
function Sources({ list }: { list: GovSource[] }) {
  return <>{list.map((s) => <span key={s.url}>; <a href={s.url}>{s.name}</a>{s.date && <>, {mediumDate(s.date)}</>}</span>)}</>;
}

/** Every dated promise as one square under its grade, each grade with the rule it was counted by: the page's opening figure. */
function Score({ today }: { today: string }) {
  const rows = ORDER.map((s) => ({ s, list: promises.filter((p) => promiseState(p, today) === s) })).filter((r) => r.list.length > 0 || GRADES.some((g) => g === r.s));
  const count = (s: State) => rows.find((r) => r.s === s)?.list.length ?? 0;
  const due = promises.filter((p) => p.date <= a.checked || p.grade === "done" || p.grade === "missed").length;
  return (
    <figure className="agr-score" data-testid="agr-score" aria-labelledby="agr-score-h">
      <h2 id="agr-score-h">{count("done")} of {promises.length} dated promises are done</h2>
      <p className="agr-lead">{due} have come due or been settled so far, and {promises.length - due} are not due yet. Each square is one promise, earliest first.</p>
      <dl>
        {rows.map(({ s, list }) => (
          <div key={s} className="agr-grade" data-grade={s}>
            <dt><b>{list.length}</b> {gradeOf(s).name}</dt>
            <dd>
              {list.length > 0 && <ol>{list.map((p) => <li key={p.id}><a href={`#p-${p.id}`} className={`agr-sq ${s}`} title={`${p.title}, ${mediumDate(p.date)}`}><span aria-hidden="true">{MARK[s]}</span><span className="sr-only">{p.title}, {mediumDate(p.date)}</span></a></li>)}</ol>}
              <p>{gradeOf(s).rule}</p>
            </dd>
          </div>
        ))}
      </dl>
      <figcaption>Checked {mediumDate(a.checked)}. The agreements hold many more promises that carry no date, and those are not counted here.</figcaption>
    </figure>
  );
}

/** What UTJ may do, and when, if the Basic Law: Service is late, set against the budget's legal deadline. */
function Ladder() {
  const steps = ladderSteps();
  const end = budgetDeadline();
  const days = (from: string, to: string) => (Date.parse(to) - Date.parse(from)) / 86_400_000;
  const widths = steps.map((s, i) => `${days(s.date, steps[i + 1]?.date ?? end)}fr`).join(" ");
  return (
    <figure className="agr-ladder" data-testid="agr-ladder">
      <ol style={{ "--agr-cols": widths } as React.CSSProperties}>
        {steps.map((s, i) => (
          <li key={s.after} className={`s${i}`}><i aria-hidden="true" /><time dateTime={s.date}>{i === 0 ? "After " : "From "}{shortDate(s.date)}</time><b>{s.title}</b><p>{s.text}</p></li>
        ))}
      </ol>
      <p className="agr-end"><time dateTime={end}>{shortDate(end)}</time> Last day to pass the 2027 budget. If it has not passed, the Knesset dissolves.</p>
      <figcaption>{a.ladder.extension} Missing the other service deadlines starts the same steps. <span className="fig-src"><Refs refs={a.ladder.refs} /></span></figcaption>
    </figure>
  );
}

/** The coalition agreements (English): dated promises, the penalty clock, each clause in plain words, and where they clash. */
export default function Agreements({ now }: { now: number }) {
  const today = israelDate(now);
  return (
    <div className="agr" data-testid="coalition-agreements">
      <Score today={today} />
      <p className="agr-note" data-testid="agr-note"><b>How this was read.</b> {a.basis} <a href="#agr-docs">What we could not check</a></p>

      <section aria-labelledby="agr-late">
        <h2 id="agr-late">If the draft law is late</h2>
        <p className="agr-lead">United Torah Judaism (UTJ) wrote penalties into its agreement. If the Basic Law: Service does not pass by {mediumDate(ladderSteps()[0].date)}, they start automatically and reach their last step 16 days before the budget deadline.</p>
        <Ladder />
      </section>

      <section aria-labelledby="agr-promises">
        <h2 id="agr-promises">Promises with a date</h2>
        <ol className="agr-list">
          {promises.map((p) => {
            const state = promiseState(p, today);
            return (
              <li key={p.id} id={`p-${p.id}`} className={state}>
                <time dateTime={p.date}>{mediumDate(p.date)}</time>
                <div><h3>{p.title}</h3><p>{p.text}</p><p className="agr-src"><span className={`agr-sq agr-sw ${state}`} aria-hidden="true">{MARK[state]}</span><b>{gradeOf(state).name}</b> · <Refs refs={p.refs} /><Sources list={p.sources} /></p></div>
              </li>
            );
          })}
        </ol>
      </section>

      <section aria-labelledby="agr-clauses">
        <h2 id="agr-clauses">What the clauses say</h2>
        <p className="agr-lead">These are promises between parties, not laws. Most still need a cabinet decision, a vote in the Knesset or money in the budget.</p>
        {a.topics.map((t) => (
          <section key={t.id} className="agr-topic" aria-labelledby={`t-${t.id}`}>
            <h3 id={`t-${t.id}`}>{t.name}</h3>
            <ul>
              {a.clauses.filter((c) => c.topic === t.id).map((c) => (
                <li key={c.id} id={`c-${c.id}`}>
                  <h4>{c.title}</h4><p>{c.text}</p>
                  {c.he && <p className="agr-he" lang="he" dir="rtl">{c.he}</p>}
                  <p className="agr-src"><Refs refs={c.refs} /><Sources list={c.sources} /></p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </section>

      <section aria-labelledby="agr-clash">
        <h2 id="agr-clash">Where the agreements clash</h2>
        <p className="agr-lead">Eisenkot&apos;s party is a side to all of them, so it owes both sides of each pair.</p>
        <div className="agr-clash">
          {a.conflicts.map((c) => (
            <div key={c.title}><h3>{c.title}</h3>{[c.a, c.b].map((s) => <p key={s.ref.doc + s.ref.n}>{s.text} <span className="agr-src"><Refs refs={[s.ref]} /></span></p>)}</div>
          ))}
        </div>
        <p className="agr-src">Compared from machine translations of the Hebrew. The <a href={a.conflictsSource.url}>{a.conflictsSource.name}</a> listed these and other conflicts on {mediumDate(a.conflictsSource.date!)}.</p>
      </section>

      <section aria-labelledby="agr-docs">
        <h2 id="agr-docs">The documents, and what we could not check</h2>
        <ul className="agr-docs">{a.docs.map((d) => <li key={d.id}><a href={d.url}>{d.name}</a> (Hebrew PDF). {d.parties}. {d.note}</li>)}</ul>
        <ul className="agr-docs">{a.limits.map((l) => <li key={l}>{l}</li>)}</ul>
        <p className="agr-src"><Link href="/government">The government in office</Link></p>
      </section>
    </div>
  );
}

/** What the agreements say on one issue, set above that issue page's campaign-era text. */
export function IssueAgreements({ issue }: { issue: IssueSlug }) {
  const list = clausesFor(issue);
  if (!list.length) return null;
  return (
    <section className="agr agr-issue" aria-labelledby="agr-issue-h" data-testid="issue-agreements">
      <h2 id="agr-issue-h">What the new government agreed</h2>
      <ul>{list.map((c) => <li key={c.id}><h3>{c.title}</h3><p>{c.text}</p><p className="agr-src"><Refs refs={c.refs} /><Sources list={c.sources} /></p></li>)}</ul>
      <p className="agr-src">Checked {mediumDate(a.checked)}, from machine translations of the published Hebrew. <Link href="/government/agreements">All the coalition agreements, and which promises have been kept</Link></p>
    </section>
  );
}
