"use client";
import { useLayoutEffect, useRef, useState } from "react";
import { countVotes, DISSENTERS, endings, voteUnits, type Vote } from "@/lib/government-endings";
import { ORDER } from "@/lib/hall/colors";
import type { Lang } from "@/lib/i18n";
import { comma, textFrom, type PageDict } from "@/lib/i18n/page-text-client";
import Person from "./Person";

const UNITS = voteUnits(), PRESETS = endings.scenarios.filter((s) => s.test === "budget"), RULE = endings.tests.find((x) => x.id === "budget")!;
const NEXT: Record<Vote, Vote> = { for: "against", against: "abstain", abstain: "for" }, SIDES: { v: Vote; label: string }[] = [{ v: "for", label: "For" }, { v: "against", label: "Against" }, { v: "abstain", label: "Abstain" }];
const rank = (id: string) => (id === DISSENTERS ? -1 : ORDER.indexOf(id));

/** Would a budget pass? Every party stands where it stood in December; tap one and its people walk to the other side. Arithmetic on today's seats, no odds. */
export default function CountWidget({ dict, lang }: { dict: PageDict; lang: Lang }) {
  const tx = textFrom(dict), [votes, setVotes] = useState(PRESETS[0].votes), root = useRef<HTMLElement>(null), was = useRef(new Map<string, DOMRect>()), held = useRef<string | null>(null);
  const c = countVotes(votes, RULE.rule), scenario = PRESETS.find((s) => UNITS.every((u) => s.votes[u.id] === votes[u.id]));
  /** Remembers where everyone stands, so that they can walk from there. */
  const change = (next: Record<string, Vote>, focus: string | null = null) => {
    root.current?.querySelectorAll<HTMLElement>("[data-who]").forEach((e) => was.current.set(e.dataset.who!, e.getBoundingClientRect()));
    held.current = focus; setVotes(next);
  };
  useLayoutEffect(() => {
    // A party's button moves to the other list with it, and keeps the reader's place.
    if (held.current) root.current?.querySelector<HTMLElement>(`[data-unit="${held.current}"]`)?.focus({ preventScroll: true });
    held.current = null;
    if (!matchMedia("(prefers-reduced-motion:reduce)").matches) root.current?.querySelectorAll<HTMLElement>("[data-who]").forEach((e, i) => {
      const a = was.current.get(e.dataset.who!), b = e.getBoundingClientRect();
      if (a && (Math.abs(a.x - b.x) > 1 || Math.abs(a.y - b.y) > 1)) e.animate([{ transform: `translate(${a.x - b.x}px,${a.y - b.y}px) scale(${a.width / b.width})` }, { transform: "none" }], { duration: 520, delay: (i % 9) * 18, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" });
    });
    was.current.clear();
  }, [votes]);
  const total = { for: c.for, against: c.against, abstain: c.abstain }, on = (v: Vote) => UNITS.filter((u) => votes[u.id] === v).sort((a, b) => rank(a.id) - rank(b.id));
  return (
    <article className="ew-count" ref={root} data-testid="vote-test">
      <h1 className="ew-h">{tx("Would a budget pass?")}</h1>
      <p className="ew-verdict" role="status">{c.passes ? tx("Passes") : c.short === 1 ? tx("Fails, 1 vote short") : tx("Fails, {0} votes short", c.short)}<span className="sr-only">. {tx("For {0}, against {1}, abstaining {2}", c.for, c.against, c.abstain)}</span></p>
      <p className="ew-text">{tx("Tap a party to change its vote.")}</p>
      <div className="ew-sides">
        {SIDES.map(({ v, label }) => (
          <section key={v} className={`ew-side ew-${v}`}>
            <h2><b>{total[v]}</b> {tx(label)}</h2>
            <div className="ew-crowd" aria-hidden="true">{on(v).flatMap((u) => Array.from({ length: u.seats }, (_, i) => <span key={`${u.id}${i}`} data-who={`${u.id}${i}`} onClick={() => change({ ...votes, [u.id]: NEXT[v] })}><Person party={u.id} /></span>))}</div>
            <ul>{[...on(v)].sort((a, b) => b.seats - a.seats).map((u) => <li key={u.id}><button type="button" data-unit={u.id} onClick={() => change({ ...votes, [u.id]: NEXT[v] }, u.id)}><Person party={u.id} /><span>{tx(u.name)}<span className="sr-only">, {tx(label)}</span></span> <b>{u.seats}</b></button></li>)}</ul>
          </section>
        ))}
      </div>
      <div className="ew-try" role="group" aria-label={tx("Load an example")}>
        {PRESETS.map((s) => <button key={s.id} type="button" aria-pressed={s === scenario} onClick={() => change(s.votes)}>{tx(s.title)}</button>)}
      </div>
      <p className="ew-text">{tx(scenario ? scenario.text : "Your own line-up.")} {!c.passes && tx(RULE.fail)}</p>
      <p className="ew-note">{tx("Four coalition dissenters")}: {endings.dissenters.map((d) => tx(d.name)).join(comma(lang))}. {tx("Arithmetic on today's seats, not a forecast.")} {tx(RULE.ask)}</p>
    </article>
  );
}
