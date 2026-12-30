import Link from "next/link";
import { agreements as a, budgetDeadline, clausesFor, docOf, GRADES, ladderSteps, promises, promiseState, type Grade, type Ref } from "@/lib/coalition-agreements";
import type { IssueSlug } from "@/lib/articles";
import { mediumDate, shortDate } from "@/lib/format";
import type { GovSource } from "@/lib/government-in-office";
import { addDays } from "@/lib/formation";
import { israelDate } from "@/lib/home-since";
import { editionPath, type Lang } from "@/lib/i18n";
import { pageText } from "@/lib/i18n/page-text";
import { SourceItems, SourceLink } from "@/components/SourceList";
import ClauseLinks from "./ClauseLinks";
import { PromiseFilter, PromiseLink } from "./PromiseTools";
import "./agreements.css";

/** "Due in the next 30 days" on the list of dated promises. */
const SOON = 30;
type State = Grade | "passed";
const ORDER: State[] = ["done", "partly", "begun", "none", "missed", "passed"];
const MARK: Record<State, string> = { done: "✓", partly: "", begun: "", none: "", missed: "✕", passed: "?" };
const gradeOf = (s: State) => (s === "passed" ? { name: "Date passed", rule: "It fell due after our last check, so we have not graded it." } : a.grades[s]);

function Sources({ list, lang }: { list: GovSource[]; lang: Lang }) {
  return <>{list.length > 0 && "; "}<SourceItems list={list} lang={lang} /></>;
}

/** Every dated promise as one square under its grade, each grade with the rule it was counted by: the page's opening figure. */
function Score({ today, lang }: { today: string; lang: Lang }) {
  const t = pageText(lang);
  const rows = ORDER.map((s) => ({ s, list: promises.filter((p) => promiseState(p, today) === s) })).filter((r) => r.list.length > 0 || GRADES.some((g) => g === r.s));
  const count = (s: State) => rows.find((r) => r.s === s)?.list.length ?? 0;
  const due = promises.filter((p) => p.date <= a.checked || p.grade === "done" || p.grade === "missed").length;
  return (
    <figure className="agr-score" data-testid="agr-score" aria-labelledby="agr-score-h">
      <h2 id="agr-score-h">{t("{0} of {1} dated promises are done", count("done"), promises.length)}</h2>
      <p className="agr-lead">{t("{0} have come due or been settled so far, and {1} are not due yet. Each square is one promise, earliest first.", due, promises.length - due)}</p>
      <dl>
        {rows.map(({ s, list }) => (
          <div key={s} className="agr-grade" data-grade={s}>
            <dt><b>{list.length}</b> {t(gradeOf(s).name)}</dt>
            <dd>
              {list.length > 0 && <ol>{list.map((p) => <li key={p.id}><a href={`#p-${p.id}`} className={`agr-sq ${s}`} title={`${t(p.title)}, ${mediumDate(p.date, lang)}`}><span aria-hidden="true">{MARK[s]}</span><span className="sr-only">{t(p.title)}, {mediumDate(p.date, lang)}</span></a></li>)}</ol>}
              <p>{t(gradeOf(s).rule)}</p>
            </dd>
          </div>
        ))}
      </dl>
      <figcaption>{t("Checked {0}. The agreements hold many more promises that carry no date, and those are not counted here.", mediumDate(a.checked, lang))}</figcaption>
    </figure>
  );
}

/** What UTJ may do, and when, if the Basic Law: Service is late, set against the budget's legal deadline. */
function Ladder({ lang }: { lang: Lang }) {
  const t = pageText(lang);
  const steps = ladderSteps();
  const end = budgetDeadline();
  const days = (from: string, to: string) => (Date.parse(to) - Date.parse(from)) / 86_400_000;
  const widths = steps.map((s, i) => `${days(s.date, steps[i + 1]?.date ?? end)}fr`).join(" ");
  return (
    <figure className="agr-ladder" data-testid="agr-ladder">
      <ol style={{ "--agr-cols": widths } as React.CSSProperties}>
        {steps.map((s, i) => (
          <li key={s.after} className={`s${i}`}><i aria-hidden="true" /><time dateTime={s.date}>{t(i === 0 ? "After {0}" : "From {0}", shortDate(s.date, lang))}</time><b>{t(s.title)}</b><p>{t(s.text)}</p></li>
        ))}
      </ol>
      <p className="agr-end"><time dateTime={end}>{shortDate(end, lang)}</time> {t("Last day to pass the 2027 budget. If it has not passed, the Knesset dissolves.")}</p>
      <figcaption>{t(a.ladder.extension)} {t("Missing the other service deadlines starts the same steps.")} <span className="fig-src"><ClauseLinks refs={a.ladder.refs} lang={lang} /></span></figcaption>
    </figure>
  );
}

/** The coalition agreements: dated promises, the penalty clock, each clause in plain words, and where they clash. */
export default function Agreements({ now, lang = "en" }: { now: number; lang?: Lang }) {
  const t = pageText(lang);
  const today = israelDate(now), horizon = addDays(today, SOON);
  const soon = promises.filter((p) => p.date >= today && p.date <= horizon && !["done", "missed"].includes(p.grade));
  return (
    <div className="agr" data-testid="coalition-agreements">
      <Score today={today} lang={lang} />
      <p className="agr-note" data-testid="agr-note"><b>{t("How this was read.")}</b> {t(a.basis)} <a href="#agr-docs">{t("What we could not check")}</a></p>

      <section aria-labelledby="agr-late">
        <h2 id="agr-late">{t("If the draft law is late")}</h2>
        <p className="agr-lead">{t("United Torah Judaism (UTJ) wrote penalties into its agreement. If the Basic Law: Service does not pass by {0}, they start automatically and reach their last step 16 days before the budget deadline.", mediumDate(ladderSteps()[0].date, lang))}</p>
        <Ladder lang={lang} />
      </section>

      <section aria-labelledby="agr-promises">
        <h2 id="agr-promises">{t("Promises with a date")}</h2>
        <PromiseFilter all={t("All {0}", promises.length)} soon={t("Due in the next 30 days: {0}", soon.length)}>
        <ol className="agr-list">
          {promises.map((p) => {
            const state = promiseState(p, today);
            return (
              <li key={p.id} id={`p-${p.id}`} className={state} data-soon={soon.includes(p) || undefined}>
                <time dateTime={p.date}>{mediumDate(p.date, lang)}</time>
                <div><h3>{t(p.title)}</h3><p>{p.texts.map((x) => t(x)).join(" ")}</p><p className="agr-src"><span className={`agr-sq agr-sw ${state}`} aria-hidden="true">{MARK[state]}</span><b>{t(gradeOf(state).name)}</b> · <ClauseLinks refs={p.refs} lang={lang} /><Sources list={p.sources} lang={lang} /></p><PromiseLink id={`p-${p.id}`} label={t("Copy the link")} copied={t("Link copied")} about={t(p.title)} /></div>
              </li>
            );
          })}
        </ol>
        </PromiseFilter>
      </section>

      <section aria-labelledby="agr-clauses">
        <h2 id="agr-clauses">{t("What the clauses say")}</h2>
        <p className="agr-lead">{t("These are promises between parties, not laws. Most still need a cabinet decision, a vote in the Knesset or money in the budget.")}</p>
        {a.topics.map((x) => (
          <section key={x.id} className="agr-topic" aria-labelledby={`t-${x.id}`}>
            <h3 id={`t-${x.id}`}>{t(x.name)}</h3>
            <ul>
              {a.clauses.filter((c) => c.topic === x.id).map((c) => (
                <li key={c.id} id={`c-${c.id}`}>
                  <h4>{t(c.title)}</h4><p>{t(c.text)}</p>
                  {c.he && <p className="agr-he" lang="he" dir="rtl">{c.he}</p>}
                  <p className="agr-src"><ClauseLinks refs={c.refs} lang={lang} /><Sources list={c.sources} lang={lang} /></p>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </section>

      <section aria-labelledby="agr-clash">
        <h2 id="agr-clash">{t("Where the agreements clash")}</h2>
        <p className="agr-lead">{t("Eisenkot's party is a side to all of them, so it owes both sides of each pair.")}</p>
        <div className="agr-clash">
          {a.conflicts.map((c) => (
            <div key={c.title}><h3>{t(c.title)}</h3>{[c.a, c.b].map((s) => <p key={s.ref.doc + s.ref.n}>{t(s.text)} <span className="agr-src"><ClauseLinks refs={[s.ref]} lang={lang} /></span></p>)}</div>
          ))}
        </div>
        <p className="agr-src">{t("Compared from machine translations of the Hebrew. A news report listed these and other conflicts:")} <SourceLink s={a.conflictsSource} lang={lang} /></p>
      </section>

      <section aria-labelledby="agr-docs">
        <h2 id="agr-docs">{t("The documents, and what we could not check")}</h2>
        <ul className="agr-docs">{a.docs.map((d) => <li key={d.id}><a href={d.url}>{t(d.name)}</a> {t("(Hebrew PDF). {0}.", t(d.parties))} {t(d.note)}</li>)}</ul>
        <ul className="agr-docs">{a.limits.map((l) => <li key={l}>{t(l)}</li>)}</ul>
        <p className="agr-src"><Link href={editionPath("/government", lang)!}>{t("The government in office")}</Link></p>
      </section>
    </div>
  );
}

/** What the agreements say on one issue, set above that issue page's campaign-era text. */
export function IssueAgreements({ issue, lang = "en" }: { issue: IssueSlug; lang?: Lang }) {
  const t = pageText(lang);
  const list = clausesFor(issue);
  if (!list.length) return null;
  return (
    <section className="agr agr-issue" aria-labelledby="agr-issue-h" data-testid="issue-agreements">
      <h2 id="agr-issue-h">{t("What the new government agreed")}</h2>
      <ul>{list.map((c) => <li key={c.id}><h3>{t(c.title)}</h3><p>{t(c.text)}</p><p className="agr-src"><ClauseLinks refs={c.refs} lang={lang} /><Sources list={c.sources} lang={lang} /></p></li>)}</ul>
      <p className="agr-src">{t("Checked {0}, from machine translations of the published Hebrew.", mediumDate(a.checked, lang))} <Link href={editionPath("/government/agreements", lang)!}>{t("All the coalition agreements, and which promises have been kept")}</Link></p>
    </section>
  );
}
