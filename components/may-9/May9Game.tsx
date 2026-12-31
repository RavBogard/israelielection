"use client";
import { quietReplace } from "@/lib/quiet-history";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { longDate, mediumDate } from "@/lib/format";
import { budgetElection, dissolvedOn, type Vote } from "@/lib/government-endings";
import { editionPath, type Lang } from "@/lib/i18n";
import { comma, textFrom, type PageDict, type PageText } from "@/lib/i18n/page-text-client";
import { budgetCount, budgetStands, cleanRun, costsOf, endingOf, game, lawCount, lawVotes, PATH, resultText, scoreLine, sinkers, STEPS, UNITS, type SourceId, type Stands } from "@/lib/may-9";
import { countShare } from "@/lib/usage";
import VoteBars from "./VoteBars";
import { W } from "./words";
import "./may-9.css";

const votesOf = (s: Stands): Record<string, Vote> => Object.fromEntries(Object.entries(s).map(([k, v]) => [k, v.vote]));
/** An edition's words: its dictionary, its language and how it lists names. */
type Edition = { t: PageText; lang: Lang; dict: PageDict; names: (list: string[]) => string };
const editionOf = (lang: Lang, dict: PageDict): Edition => ({
  t: textFrom(dict), lang, dict, names: (list) => (lang === "en" ? new Intl.ListFormat("en-US", { type: "conjunction" }).format(list) : list.join(comma(lang))),
});
/** Dated sources in a row. The dictionary holds only names that describe a document; an outlet's stays as published. */
function Cite({ ids, ed: { lang, dict } }: { ids: SourceId[]; ed: Edition }) {
  return <p className="fig-src">{ids.map((id, i) => {
    const s = game.sources[id], name = lang === "en" ? s.name : dict[s.name];
    return <span key={id}>{i > 0 && "; "}<a href={s.url} hrefLang={name ? undefined : "en"}>{name ?? <bdi lang="en">{s.name}</bdi>}</a>{s.date && <>, {mediumDate(s.date, lang)}</>}</span>;
  })}</p>;
}

/** Four decisions as Eisenkot, the votes after each, and a result with its own link. `initial` is a finished run from a shared link. */
export default function May9Game({ initial, lang = "en", dict = {} }: { initial: string; lang?: Lang; dict?: PageDict }) {
  const ed = editionOf(lang, dict), { t } = ed;
  const [run, setRun] = useState(initial);
  /** After a choice its result shows first; the next decision waits for the reader. */
  const [reading, setReading] = useState(false);
  const [shared, setShared] = useState(initial !== "");
  const [note, setNote] = useState("");
  const stage = useRef<HTMLDivElement>(null), moved = useRef(false);
  const end = endingOf(run), done = end && !reading;

  useEffect(() => {
    const url = new URL(window.location.href);
    if (done) url.searchParams.set("run", run); else url.searchParams.delete("run");
    if (url.href !== window.location.href) quietReplace(url);
  }, [done, run]);
  // Each new screen starts at its own heading, for eyes and for screen readers. Not on arrival.
  useEffect(() => {
    if (!moved.current) return;
    stage.current?.focus({ preventScroll: true });
    stage.current?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [run, reading]);

  const go = (next: string, read: boolean) => { moved.current = true; setNote(""); setShared(false); setRun(cleanRun(next)); setReading(read); };
  const share = async () => {
    const url = `${window.location.origin}${editionPath(PATH, lang)}?run=${run}`;
    const text = t(end!.won ? W.shareWon : W.shareLost, scoreLine(end!, t));
    try {
      if (navigator.share && matchMedia("(pointer: coarse)").matches) { await navigator.share({ text, url }); countShare("link"); return; }
      await navigator.clipboard.writeText(`${text} ${url}`);
      countShare("link");
      setNote(t(W.copied));
    } catch (e) {
      if ((e as Error).name !== "AbortError") setNote(t(W.copyFailed, url));
    }
  };

  const at = reading ? run.length - 1 : run.length;
  const budget = budgetStands(run), count = budgetCount(run);
  return (
    <div className="m9" data-usage="may_9" data-testid="may-9">
      <div className="m9-stage" ref={stage} tabIndex={-1} role="group" aria-label={done ? t(W.yourResult) : t(W.decision, at + 1, STEPS.length)}>
        {done ? <Result ed={ed} run={run} shared={shared} onShare={share} note={note} onAgain={() => go("", false)} /> : (
          <>
            <ol className="m9-track" aria-hidden="true">
              {STEPS.map((s, i) => <li key={s.id} className={i < at || (i === at && reading) ? "past" : i === at ? "now" : ""}>{t(s.when)}</li>)}
              <li className="goal">{t(W.goal)}</li>
            </ol>
            {reading ? <Reading ed={ed} run={run} onNext={() => go(run, false)} onBack={() => go(run.slice(0, -1), false)} /> : (
              <section className="m9-step">
                <p className="m9-count">{t(W.decision, at + 1, STEPS.length)}</p>
                <h2>{t(STEPS[at].title)}</h2>
                <p className="m9-text">{t(STEPS[at].text)}</p>
                <div className="m9-options">
                  {STEPS[at].options.map((o) => <button key={o.id} type="button" onClick={() => go(run + o.id, true)}><b>{t(o.label)}</b><span>{t(o.sub)}</span></button>)}
                </div>
                <Cite ids={STEPS[at].sources} ed={ed} />
              </section>
            )}
            {!end || end.by === "budget" ? <figure className="m9-meter">
              <figcaption>{t(run ? W.now : W.start)} <b className={count.passes ? "yes" : "no"}>{t(count.passes ? W.would : W.wouldNot)}</b></figcaption>
              <VoteBars votes={votesOf(budget)} label={t(W.stands)} t={t} sep={comma(lang)} />
            </figure> : null}
          </>
        )}
      </div>
      {run && <Decisions t={t} run={run} done={!!done} onChange={(i) => go(run.slice(0, i), false)} />}
      <details className="m9-limits">
        <summary>{t(W.limits)}</summary>
        <ul>{game.limits.map((x) => <li key={x}>{t(x)}</li>)}</ul>
      </details>
      <p className="m9-checked">{t(W.checked, mediumDate(game.checked, lang))}</p>
    </div>
  );
}

function Reading({ ed, run, onNext, onBack }: { ed: Edition; run: string; onNext: () => void; onBack: () => void }) {
  const { t, lang } = ed, i = run.length - 1, law = i === 2 ? lawVotes(run) : null, c = lawCount(run), option = STEPS[i].options.find((o) => o.id === run[i])!;
  const failed = !!law && !c!.passes;
  return (
    <section className="m9-step">
      <p className="m9-count">{t(W.chose)}</p>
      <h2>{t(option.label)}</h2>
      {law && (
        <figure className="m9-law">
          <figcaption>{t(W.lawVote)} <b className={c!.passes ? "yes" : "no"}>{t(c!.passes ? W.passed : W.failed)}</b></figcaption>
          <VoteBars votes={law} label={t(W.lawVote)} t={t} sep={comma(lang)} />
          <p className="fig-note">{t(game.lawNotes[run[2] as "a" | "b"])}</p>
          <Cite ids={run[2] === "a" ? ["deri", "utjrebels", "bennett"] : ["bennett", "rebels"]} ed={ed} />
        </figure>
      )}
      <p className="m9-text">{t(failed ? W.neverOpen : resultText(run))}</p>
      <div className="m9-act">
        <button type="button" className="btn primary" onClick={onNext}>{t(endingOf(run) ? W.seeEnd : W.next)}</button>
        <button type="button" className="btn" onClick={onBack}>{t(W.back)}</button>
      </div>
    </section>
  );
}

function Result({ ed, run, shared, onShare, note, onAgain }: { ed: Edition; run: string; shared: boolean; onShare: () => void; note: string; onAgain: () => void }) {
  const { t, lang } = ed, to = (path: string) => editionPath(path, lang) ?? path;
  const e = endingOf(run)!, stands = budgetStands(run), votes = e.by === "law" ? lawVotes(run)! : votesOf(stands), sunk = sinkers(run);
  // English puts the article inside a sentence in lower case; the other editions use the name as it stands.
  const sinker = (u: (typeof UNITS)[number]) => (lang !== "en" ? t(u.name) : u.id === "jl" ? "the Joint List" : u.name.replace(/^The /, "the "));
  const reasons = Object.entries(Object.groupBy(UNITS, (u) => stands[u.id].why)) as [keyof typeof game.why, typeof UNITS][];
  return (
    <section className="m9-result">
      {shared && <p className="m9-shared">{t(W.fromLink)}</p>}
      <h2 className={e.won ? "won" : ""}>{t(e.won ? (shared ? W.theyWon : W.won) : shared ? W.theyLost : W.lost)}</h2>
      <p className="m9-score">{[scoreLine(e, t), ...(e.won ? [t(W.carriesOn, longDate(e.date, lang))] : [...(e.by === "law" ? [t(W.neverOpened)] : []), t(W.dissolves, longDate(dissolvedOn, lang), longDate(budgetElection, lang))])].join(lang === "zh" ? "" : " ")}</p>
      <div className="m9-act">
        {shared ? <button type="button" className="btn primary" onClick={onAgain}>{t(W.playIt)}</button> : <>
          <button type="button" className="btn primary" onClick={onShare}>{t(W.share)}</button>
          <button type="button" className="btn" onClick={onAgain}>{t(W.again)}</button>
        </>}
        <span role="status">{note}</span>
      </div>
      <figure className="m9-meter">
        <figcaption>{t(e.by === "law" ? W.lawVote : W.finalVote)}</figcaption>
        <VoteBars votes={votes} label={scoreLine(e, t)} t={t} sep={comma(lang)} />
      </figure>
      <div className="m9-two">
        <div><h3>{t(W.cost)}</h3><ul>{costsOf(run).map((c) => <li key={c}>{t(game.costs[c])}</li>)}</ul></div>
        {e.won && <div><h3>{t(W.sinkers)}</h3><p>{sunk.length ? t(sunk.length > 1 ? W.sinkMany : W.sinkOne, ed.names(sunk.map(sinker))) : t(W.sinkNone)}</p></div>}
      </div>
      {e.by === "budget" && (
        <details className="m9-why">
          <summary>{t(W.why)}</summary>
          <ul>
            {reasons.map(([id, units]) => <li key={id}><b>{ed.names(units.map((u) => t(u.name)))}</b> <em>{t(game.bases[game.why[id].basis])}</em><p>{t(game.why[id].text)}</p><Cite ids={game.why[id].sources} ed={ed} /></li>)}
          </ul>
        </details>
      )}
      <p className="m9-next"><Link href={to("/government/how-it-could-end")}>{t(W.real)}</Link> <Link href={to("/government/agreements")}>{t(W.signed)}</Link></p>
    </section>
  );
}

function Decisions({ t, run, done, onChange }: { t: PageText; run: string; done: boolean; onChange: (i: number) => void }) {
  return (
    <section className="m9-log" aria-labelledby="m9-log-h">
      <h2 id="m9-log-h">{t(done ? W.decisions : W.soFar)}</h2>
      <ol>
        {[...run].map((c, i) => <li key={STEPS[i].id}><span>{t(STEPS[i].when)}</span><b>{t(STEPS[i].options.find((o) => o.id === c)!.label)}</b><button type="button" onClick={() => onChange(i)} aria-label={t(W.changeOne, t(STEPS[i].when))}>{t(W.change)}</button></li>)}
      </ol>
      {run.length > 1 && <p className="fig-note">{t(W.restarts)}</p>}
    </section>
  );
}
