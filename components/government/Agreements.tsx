import Link from "next/link";
import { agreements as a, clausesFor, GRADES, promises, promiseState, type Grade } from "@/lib/coalition-agreements";
import type { IssueSlug } from "@/lib/articles";
import { mediumDate } from "@/lib/format";
import type { GovSource } from "@/lib/government-in-office";
import { addDays } from "@/lib/formation";
import { israelDate } from "@/lib/home-since";
import { editionPath, type Lang } from "@/lib/i18n";
import { pageText } from "@/lib/i18n/page-text";
import { SourceItems } from "@/components/SourceList";
import Fold from "@/components/Fold";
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

/** Every dated promise as one square under its grade, each grade with the rule it was counted by. */
function Score({ today, lang }: { today: string; lang: Lang }) {
  const t = pageText(lang);
  const rows = ORDER.map((s) => ({ s, list: promises.filter((p) => promiseState(p, today) === s) })).filter((r) => r.list.length > 0 || GRADES.some((g) => g === r.s));
  const count = (s: State) => rows.find((r) => r.s === s)?.list.length ?? 0;
  const due = promises.filter((p) => p.date <= a.checked || p.grade === "done" || p.grade === "missed").length;
  return (
    <figure className="agr-score" data-testid="agr-score" aria-labelledby="agr-score-h">
      <h3 id="agr-score-h">{t("{0} of {1} dated promises are done", count("done"), promises.length)}</h3>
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

/** The coalition agreements on the government page: how many dated promises are kept, then each one with who signed it, its date and its source. */
export default function AgreedPromises({ now, lang = "en" }: { now: number; lang?: Lang }) {
  const t = pageText(lang);
  const today = israelDate(now), horizon = addDays(today, SOON);
  const soon = promises.filter((p) => p.date >= today && p.date <= horizon && !["done", "missed"].includes(p.grade));
  return (
    <div className="agr" data-testid="coalition-agreements">
      <Score today={today} lang={lang} />
      <p className="agr-note" data-testid="agr-note"><b>{t("How this was read.")}</b> {t(a.basis)}</p>
      <Fold id="promises" title={t("Promises with a date")} note={t("Due in the next 30 days: {0}", soon.length)}>
        <PromiseFilter all={t("All {0}", promises.length)} soon={t("Due in the next 30 days: {0}", soon.length)}>
        <ol className="agr-list">
          {promises.map((p) => {
            const state = promiseState(p, today);
            return (
              <li key={p.id} id={`p-${p.id}`} className={state} data-soon={soon.includes(p) || undefined}>
                <time dateTime={p.date}>{mediumDate(p.date, lang)}</time>
                <div><h3>{t(p.title)}</h3><p className="agr-src"><span className={`agr-sq agr-sw ${state}`} aria-hidden="true">{MARK[state]}</span><b>{t(gradeOf(state).name)}</b> · <ClauseLinks refs={p.refs} lang={lang} /><Sources list={p.sources} lang={lang} /></p><PromiseLink id={`p-${p.id}`} label={t("Copy the link")} copied={t("Link copied")} about={t(p.title)} /></div>
              </li>
            );
          })}
        </ol>
        </PromiseFilter>
      </Fold>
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
      <p className="agr-src">{t("Checked {0}, from machine translations of the published Hebrew.", mediumDate(a.checked, lang))} <Link href={editionPath("/government#agreements", lang)!}>{t("What the coalition agreements promise")}</Link></p>
    </section>
  );
}
