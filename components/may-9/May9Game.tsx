"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { SourceItems } from "@/components/SourceList";
import { longDate, mediumDate } from "@/lib/format";
import { budgetElection, dissolvedOn, type Vote } from "@/lib/government-endings";
import { budgetCount, budgetStands, cleanRun, costsOf, endingOf, game, lawCount, lawVotes, PATH, resultText, scoreLine, sinkers, STEPS, UNITS, type SourceId, type Stands } from "@/lib/may-9";
import VoteBars from "./VoteBars";
import "./may-9.css";

const votesOf = (s: Stands): Record<string, Vote> => Object.fromEntries(Object.entries(s).map(([k, v]) => [k, v.vote]));
const cite = (ids: SourceId[]) => <p className="fig-src"><SourceItems list={ids.map((id) => game.sources[id])} lang="en" /></p>;
const names = (list: string[]) => new Intl.ListFormat("en-US", { type: "conjunction" }).format(list);

/** Four decisions as Eisenkot, the votes after each, and a result with its own link. `initial` is a finished run from a shared link. */
export default function May9Game({ initial }: { initial: string }) {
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
    if (url.href !== window.location.href) window.history.replaceState(window.history.state, "", url);
  }, [done, run]);
  // Each new screen starts at its own heading, for eyes and for screen readers. Not on arrival.
  useEffect(() => {
    if (!moved.current) return;
    stage.current?.focus({ preventScroll: true });
    stage.current?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [run, reading]);

  const go = (next: string, read: boolean) => { moved.current = true; setNote(""); setShared(false); setRun(cleanRun(next)); setReading(read); };
  const share = async () => {
    const url = `${window.location.origin}${PATH}?run=${run}`;
    const text = end!.won ? `I played Israel's prime minister and got to May 9. ${scoreLine(end!)} Can you?` : `I played Israel's prime minister and my government fell. ${scoreLine(end!)} Can you do better?`;
    try {
      if (navigator.share && matchMedia("(pointer: coarse)").matches) { await navigator.share({ text, url }); return; }
      await navigator.clipboard.writeText(`${text} ${url}`);
      setNote("Copied. Paste it anywhere.");
    } catch (e) {
      if ((e as Error).name !== "AbortError") setNote(`Copying failed. The link is ${url}`);
    }
  };

  const at = reading ? run.length - 1 : run.length;
  const budget = budgetStands(run), count = budgetCount(run);
  return (
    <div className="m9" data-testid="may-9">
      <div className="m9-stage" ref={stage} tabIndex={-1} role="group" aria-label={done ? "Your result" : `Decision ${at + 1} of ${STEPS.length}`}>
        {done ? <Result run={run} shared={shared} onShare={share} note={note} onAgain={() => go("", false)} /> : (
          <>
            <ol className="m9-track" aria-hidden="true">
              {STEPS.map((s, i) => <li key={s.id} className={i < at || (i === at && reading) ? "past" : i === at ? "now" : ""}>{s.when}</li>)}
              <li className="goal">May 9</li>
            </ol>
            {reading ? <Reading run={run} onNext={() => go(run, false)} onBack={() => go(run.slice(0, -1), false)} /> : (
              <section className="m9-step">
                <p className="m9-count">Decision {at + 1} of {STEPS.length}</p>
                <h2>{STEPS[at].title}</h2>
                <p className="m9-text">{STEPS[at].text}</p>
                <div className="m9-options">
                  {STEPS[at].options.map((o) => <button key={o.id} type="button" onClick={() => go(run + o.id, true)}><b>{o.label}</b><span>{o.sub}</span></button>)}
                </div>
                {cite(STEPS[at].sources)}
              </section>
            )}
            {!end || end.by === "budget" ? <figure className="m9-meter">
              <figcaption>{run ? "If the budget vote were held now" : "Where you start: December's votes"} <b className={count.passes ? "yes" : "no"}>{count.passes ? "It would pass" : "It would fail"}</b></figcaption>
              <VoteBars votes={votesOf(budget)} label="The budget vote as it stands" />
            </figure> : null}
          </>
        )}
      </div>
      {run && <Decisions run={run} done={!!done} onChange={(i) => go(run.slice(0, i), false)} />}
      <details className="m9-limits">
        <summary>What the game simplifies</summary>
        <ul>{game.limits.map((x) => <li key={x}>{x}</li>)}</ul>
      </details>
      <p className="m9-checked">Seats, agreements and positions checked {mediumDate(game.checked, "en")}. News since then is not in the game.</p>
    </div>
  );
}

function Reading({ run, onNext, onBack }: { run: string; onNext: () => void; onBack: () => void }) {
  const i = run.length - 1, law = i === 2 ? lawVotes(run) : null, c = lawCount(run), option = STEPS[i].options.find((o) => o.id === run[i])!;
  const failed = !!law && !c!.passes;
  return (
    <section className="m9-step">
      <p className="m9-count">You chose</p>
      <h2>{option.label}</h2>
      {law && (
        <figure className="m9-law">
          <figcaption>The vote on the service law <b className={c!.passes ? "yes" : "no"}>{c!.passes ? "Passed" : "Failed"}</b></figcaption>
          <VoteBars votes={law} label="The vote on the service law" />
          <p className="fig-note">{game.lawNotes[run[2] as "a" | "b"]}</p>
          {run[2] === "a" ? cite(["deri", "utjrebels", "bennett"]) : cite(["bennett", "rebels"])}
        </figure>
      )}
      <p className="m9-text">{failed ? "Without a service law, the final budget votes never open." : resultText(run)}</p>
      <div className="m9-act">
        <button type="button" className="btn primary" onClick={onNext}>{endingOf(run) ? "See how it ends" : "Next decision"}</button>
        <button type="button" className="btn" onClick={onBack}>Choose again</button>
      </div>
    </section>
  );
}

function Result({ run, shared, onShare, note, onAgain }: { run: string; shared: boolean; onShare: () => void; note: string; onAgain: () => void }) {
  const e = endingOf(run)!, stands = budgetStands(run), votes = e.by === "law" ? lawVotes(run)! : votesOf(stands), sunk = sinkers(run);
  const reasons = Object.entries(Object.groupBy(UNITS, (u) => stands[u.id].why)) as [keyof typeof game.why, typeof UNITS][];
  return (
    <section className="m9-result">
      {shared && <p className="m9-shared">This is the result from the link you opened.</p>}
      <h2 className={e.won ? "won" : ""}>{e.won ? (shared ? "This government got to May 9" : "You got to May 9") : shared ? "This government fell" : "Your government fell"}</h2>
      <p className="m9-score">{scoreLine(e)} {e.won ? `The vote was on ${longDate(e.date, "en")}. The government carries on.` : e.by === "law" ? "The final budget votes never opened." : ""}{!e.won && ` The Knesset dissolves on ${longDate(dissolvedOn, "en")}. By our count, the election is on ${longDate(budgetElection, "en")}.`}</p>
      <div className="m9-act">
        {shared ? <button type="button" className="btn primary" onClick={onAgain}>Play it yourself</button> : <>
          <button type="button" className="btn primary" onClick={onShare}>Share your result</button>
          <button type="button" className="btn" onClick={onAgain}>Play again</button>
        </>}
        <span role="status">{note}</span>
      </div>
      <figure className="m9-meter">
        <figcaption>{e.by === "law" ? "The vote on the service law" : "The final vote on the budget"}</figcaption>
        <VoteBars votes={votes} label={scoreLine(e)} />
      </figure>
      <div className="m9-two">
        <div><h3>What it cost</h3><ul>{costsOf(run).map((c) => <li key={c}>{game.costs[c]}</li>)}</ul></div>
        {e.won && <div><h3>Who could still have sunk it</h3><p>{sunk.length ? `If ${sunk.length > 1 ? "any one of these" : "this one"} had voted against, the budget would have failed: ${names(sunk.map((u) => u.id === "jl" ? "the Joint List" : u.name.replace(/^The /, "the ")))}.` : "No single party or member could have sunk it alone."}</p></div>}
      </div>
      {e.by === "budget" && (
        <details className="m9-why">
          <summary>Why each one voted this way</summary>
          <ul>
            {reasons.map(([id, units]) => <li key={id}><b>{names(units.map((u) => u.name))}</b> <em>{game.bases[game.why[id].basis]}</em><p>{game.why[id].text}</p>{cite(game.why[id].sources)}</li>)}
          </ul>
        </details>
      )}
      <p className="m9-next"><Link href="/government/how-it-could-end">How the real government could fall</Link> <Link href="/government/agreements">What the partners signed</Link></p>
    </section>
  );
}

function Decisions({ run, done, onChange }: { run: string; done: boolean; onChange: (i: number) => void }) {
  return (
    <section className="m9-log" aria-labelledby="m9-log-h">
      <h2 id="m9-log-h">{done ? "The decisions" : "Your decisions so far"}</h2>
      <ol>
        {[...run].map((c, i) => <li key={STEPS[i].id}><span>{STEPS[i].when}</span><b>{STEPS[i].options.find((o) => o.id === c)!.label}</b><button type="button" onClick={() => onChange(i)} aria-label={`Change the ${STEPS[i].when} decision`}>Change</button></li>)}
      </ol>
      {run.length > 1 && <p className="fig-note">Changing one restarts the game from there.</p>}
    </section>
  );
}
