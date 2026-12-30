"use client";
import { useState } from "react";
import { MAJORITY } from "@/lib/coalition";
import { countVotes, DISSENTERS, endings, voteUnits, type TestId, type Vote } from "@/lib/government-endings";

const CHOICES: { v: Vote; label: string }[] = [{ v: "for", label: "For" }, { v: "abstain", label: "Abstain" }, { v: "against", label: "Against" }];
const UNITS = voteUnits();
const first = (t: TestId) => endings.scenarios.find((s) => s.test === t)!;

/** Three votes that decide the government's future, on today's factions. The reader sets who votes how; the bar and the verdict are arithmetic. */
export default function VoteTest() {
  const [test, setTest] = useState<TestId>("budget");
  const [votes, setVotes] = useState(first("budget").votes);
  const t = endings.tests.find((x) => x.id === test)!;
  const c = countVotes(votes, t.rule);
  const scenario = endings.scenarios.find((s) => s.test === test && UNITS.every((u) => s.votes[u.id] === votes[u.id]));
  const verdict = c.passes ? "Passes" : `Fails, ${c.short} vote${c.short === 1 ? "" : "s"} short`;
  const line = `For ${c.for}, against ${c.against}, abstaining ${c.abstain}`;
  const pick = (id: TestId) => { setTest(id); setVotes(first(id).votes); };
  return (
    <figure className="vt" data-testid="vote-test" aria-labelledby="vt-h">
      <h2 id="vt-h" className="sr-only">Try the votes</h2>
      <div className="vt-tabs" role="group" aria-label="Which vote">
        {endings.tests.map((x) => <button key={x.id} type="button" aria-pressed={x.id === test} onClick={() => pick(x.id)}>{x.label}</button>)}
      </div>
      <p className="vt-verdict" role="status"><b className={c.passes ? "yes" : ""}>{verdict}</b><span>{line}</span></p>
      <div className="vt-bar" role="img" aria-label={`${line}, of 120.${t.rule === "61" ? ` ${MAJORITY} needed.` : ""}`}>
        {CHOICES.map(({ v }) => c[v] > 0 && <span key={v} className={v} style={{ inlineSize: `${(c[v] / 120) * 100}%` }}><b>{c[v]}</b></span>)}
        {t.rule === "61" && <i style={{ insetInlineStart: `${(MAJORITY / 120) * 100}%` }}><span>{MAJORITY}</span></i>}
      </div>
      <p className="vt-ask"><b>What it takes:</b> {t.ask}</p>
      <div className="vt-presets" role="group" aria-label="Load an example">
        {endings.scenarios.filter((s) => s.test === test).map((s) => <button key={s.id} type="button" aria-pressed={s === scenario} onClick={() => setVotes(s.votes)}>{s.title}</button>)}
      </div>
      <p className="vt-read">{scenario ? scenario.text : "Your own line-up."} <b>If it {c.passes ? "passes" : "fails"}:</b> {c.passes ? t.pass : t.fail}</p>
      <details className="vt-set" open>
        <summary>Set how each faction votes</summary>
        <ul>
          {UNITS.map((u) => (
            <li key={u.id}>
              <span className="vt-n" id={`vt-${u.id}`}>{u.name} <b>{u.seats}</b></span>
              <span className="vt-seg" role="group" aria-labelledby={`vt-${u.id}`}>
                {CHOICES.map(({ v, label }) => <button key={v} type="button" className={v} aria-pressed={votes[u.id] === v} onClick={() => setVotes({ ...votes, [u.id]: v })}>{label}</button>)}
              </span>
              {u.id === DISSENTERS && <small>{endings.dissenters.map((d) => d.name).join(", ")}. They voted no on December 10 and are taken out of their factions&apos; numbers here.</small>}
            </li>
          ))}
        </ul>
      </details>
      <figcaption>Arithmetic on today&apos;s factions, not a forecast. Except for December&apos;s vote, no faction has said it will vote as these examples show.</figcaption>
    </figure>
  );
}
