"use client";
import { useState } from "react";
import { MAJORITY } from "@/lib/coalition";
import type { Lang } from "@/lib/i18n";
import { comma, textFrom, type PageDict } from "@/lib/i18n/page-text-client";
import { countVotes, DISSENTERS, endings, voteUnits, type TestId, type Vote } from "@/lib/government-endings";

const CHOICES: { v: Vote; label: string }[] = [{ v: "for", label: "For" }, { v: "abstain", label: "Abstain" }, { v: "against", label: "Against" }];
const UNITS = voteUnits();
const first = (t: TestId) => endings.scenarios.find((s) => s.test === t)!;

/** Three votes that decide the government's future, on today's factions. The reader sets who votes how; the bar and the verdict are arithmetic. */
export default function VoteTest({ dict, lang, only }: { dict: PageDict; lang: Lang; /** One vote and no tabs, with the parties folded away: the widget. */ only?: TestId }) {
  const tx = textFrom(dict);
  const [test, setTest] = useState<TestId>(only ?? "budget");
  const [votes, setVotes] = useState(first(only ?? "budget").votes);
  const t = endings.tests.find((x) => x.id === test)!;
  const c = countVotes(votes, t.rule);
  const scenario = endings.scenarios.find((s) => s.test === test && UNITS.every((u) => s.votes[u.id] === votes[u.id]));
  const verdict = c.passes ? tx("Passes") : c.short === 1 ? tx("Fails, 1 vote short") : tx("Fails, {0} votes short", c.short);
  const line = tx("For {0}, against {1}, abstaining {2}", c.for, c.against, c.abstain);
  const pick = (id: TestId) => { setTest(id); setVotes(first(id).votes); };
  return (
    <figure className="vt" data-usage="vote_test" data-testid="vote-test" aria-labelledby="vt-h">
      <h2 id="vt-h" className="sr-only">{tx("Try the votes")}</h2>
      {!only && <div className="vt-tabs" role="group" aria-label={tx("Which vote")}>
        {endings.tests.map((x) => <button key={x.id} type="button" aria-pressed={x.id === test} onClick={() => pick(x.id)}>{tx(x.label)}</button>)}
      </div>}
      <p className="vt-verdict" role="status"><b className={c.passes ? "yes" : ""}>{verdict}</b><span>{line}</span></p>
      <div className="vt-bar" role="img" aria-label={`${tx("{0}, of 120.", line)}${t.rule === "61" ? ` ${tx("{0} needed.", MAJORITY)}` : ""}`}>
        {CHOICES.map(({ v }) => c[v] > 0 && <span key={v} className={v} style={{ inlineSize: `${(c[v] / 120) * 100}%` }}><b>{c[v]}</b></span>)}
        {t.rule === "61" && <i style={{ insetInlineStart: `${(MAJORITY / 120) * 100}%` }}><span>{MAJORITY}</span></i>}
      </div>
      <p className="vt-ask"><b>{tx("What it takes:")}</b> {tx(t.ask)}</p>
      <div className="vt-presets" role="group" aria-label={tx("Load an example")}>
        {endings.scenarios.filter((s) => s.test === test).map((s) => <button key={s.id} type="button" aria-pressed={s === scenario} onClick={() => setVotes(s.votes)}>{tx(s.title)}</button>)}
      </div>
      <p className="vt-read">{tx(scenario ? scenario.text : "Your own line-up.")} <b>{tx(c.passes ? "If it passes:" : "If it fails:")}</b> {tx(c.passes ? t.pass : t.fail)}</p>
      <details className="vt-set" open={!only}>
        <summary>{tx("Set how each faction votes")}</summary>
        <ul>
          {UNITS.map((u) => (
            <li key={u.id}>
              <span className="vt-n" id={`vt-${u.id}`}>{tx(u.name)} <b>{u.seats}</b></span>
              <span className="vt-seg" role="group" aria-labelledby={`vt-${u.id}`}>
                {CHOICES.map(({ v, label }) => <button key={v} type="button" className={v} aria-pressed={votes[u.id] === v} onClick={() => setVotes({ ...votes, [u.id]: v })}>{tx(label)}</button>)}
              </span>
              {u.id === DISSENTERS && <small>{endings.dissenters.map((d) => tx(d.name)).join(comma(lang))}. {tx("They voted no on December 10 and are taken out of their factions' numbers here.")}</small>}
            </li>
          ))}
        </ul>
      </details>
      <figcaption>{tx("Arithmetic on today's factions, not a forecast. Except for December's vote, no faction has said it will vote as these examples show.")}</figcaption>
    </figure>
  );
}
