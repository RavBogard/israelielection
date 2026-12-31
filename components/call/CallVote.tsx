"use client";
import { useEffect, useRef, useState } from "react";
import SeatSides from "@/components/SeatSides";
import { passes, readGuess, writeGuess, type Guess } from "@/lib/call-code";
import type { CallView } from "@/lib/calls";
import { placeSeats, tally, type Side } from "@/lib/seat-sides";
import { countShare, countTool } from "@/lib/usage";
import "./call.css";

const SAY: Record<Side, string> = { for: "For", against: "Against", out: "Sits out" };
const key = (id: string) => `iv-call-${id}`;
const load = (id: string) => { try { return localStorage.getItem(key(id)); } catch { return null; } };
const save = (id: string, code: string | null) => { try { if (code) localStorage.setItem(key(id), code); else localStorage.removeItem(key(id)); } catch {} };

/**
 * A reader's call on a vote that has not happened. It stays on their own device: nothing is sent to the site and no
 * totals are kept, so there is nothing here that could read as odds. A call sent to a friend stays closed until the
 * friend has made one.
 */
export default function CallVote({ call: c, colors }: { call: CallView; colors: string[] }) {
  const [sides, setSides] = useState(c.start), [none, setNone] = useState(false);
  const [mine, setMine] = useState<Guess | null>(null), [theirs, setTheirs] = useState<Guess | null>(null), [note, setNote] = useState("");
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // The page is the same for everyone; what this reader called, and what a friend sent, are only known in the browser.
    const t = setTimeout(() => {
      const own = readGuess(c.units, load(c.id));
      setMine(own); setTheirs(readGuess(c.units, new URLSearchParams(location.search).get("from")));
      if (own === "none") setNone(true); else if (own) setSides(own);
    }, 0);
    return () => clearTimeout(t);
  }, [c.id, c.units]);

  const seatsOf = (g: Record<string, Side>) => c.seats.map((u) => g[u]);
  const words = (g: Guess) => { if (g === "none") return c.none; const n = tally(seatsOf(g)); return `${passes(n) ? c.pass : c.fail}, ${n.for} to ${n.against}`; };
  const lock = () => { const g: Guess = none ? "none" : sides; save(c.id, writeGuess(c.units, g)); setMine(g); setNote(""); countTool("call_vote"); top.current?.focus({ preventScroll: true }); top.current?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); };
  const send = async () => {
    const url = `${location.origin}/call/${c.id}?from=${writeGuess(c.units, mine!)}`, text = `I called it: ${c.title} Make your call, then see mine.`;
    try {
      if (navigator.share && matchMedia("(pointer: coarse)").matches) { await navigator.share({ title: c.title, text, url }); countShare("link"); return; }
      await navigator.clipboard.writeText(`${text} ${url}`); countShare("link"); setNote("Link copied. Your friend sees your call only after making one.");
    } catch (e) { if ((e as Error).name !== "AbortError") setNote(url); }
  };

  const shown = c.result ? c.result.sides : seatsOf(sides), n = tally(shown), waiting = !mine && !c.closed, untouched = c.parties.every((p) => sides[p.id] === c.start[p.id]);
  /** How many of the 120 a call put on the right side. */
  const right = (g: Guess) => (g === "none" ? 0 : seatsOf(g).filter((s, i) => s === c.result!.sides[i]).length);
  const verdict = (g: Guess) => {
    if (c.lapsed) return g === "none" ? "Right: there was no vote in time." : "There was no vote in time.";
    if (g === "none") return "There was a vote.";
    return `${passes(tally(seatsOf(g))) === passes(tally(c.result!.sides)) ? "Right on the result" : "Wrong on the result"}, with ${right(g)} of 120 seats on the right side.`;
  };
  const over = !!c.result || !!c.lapsed, differ = mine && theirs && mine !== "none" && theirs !== "none" ? c.parties.filter((p) => mine[p.id] !== theirs[p.id]) : [];
  const picture = !(c.lapsed && !c.result) && !(none && !c.result);

  return (
    <div className="cv" data-testid="call-vote">
      <div ref={top} tabIndex={-1} className="cv-top">
        {waiting && theirs && <p className="cv-sent">Someone sent you their call. Make yours, and then you’ll see theirs.</p>}
        {mine && !over && (
          <section className="cv-mine" aria-live="polite">
            <h2>Your call</h2>
            <p className="cv-big">{words(mine)}</p>
            {theirs && <><h2>Theirs</h2><p className="cv-big">{words(theirs)}</p>{differ.length > 0 ? <p>You differ on {new Intl.ListFormat("en").format(differ.map((p) => p.name))}.</p> : mine !== "none" && theirs !== "none" && <p>You placed every party the same way.</p>}</>}
            <p className="cv-acts"><button type="button" className="btn cv-go" onClick={send}>Send your call</button>{!c.closed && <button type="button" className="btn" onClick={() => { save(c.id, null); setMine(null); setNote(""); }}>Change it</button>}</p>
            <p role="status">{note}</p>
            <p className="fig-note">{c.closed ? "The last day has passed. The result will be here once we have confirmed it." : `Your call is kept on this device. Come back after ${c.by} to see how close you were.`}</p>
          </section>
        )}
        {over && (
          <section className="cv-mine">
            <h2>What happened</h2>
            <p className="cv-big">{c.result ? `${passes(n) ? c.pass : c.fail}, ${n.for} to ${n.against}` : c.none}</p>
            {c.result && <p className="fig-src">{c.result.when}. <a href={c.result.url} hrefLang="he">The Knesset’s own record of this vote (raw data, Hebrew)</a></p>}
            {mine && <p><b>Your call: {words(mine)}.</b> {verdict(mine)}</p>}
            {theirs && <p><b>The call you were sent: {words(theirs)}.</b> {verdict(theirs)}</p>}
          </section>
        )}
        {c.closed && !over && !mine && <p className="cv-sent">The last day to call this vote has passed. The result will be here once we have confirmed it.</p>}
      </div>

      {waiting && <p>Move any party you think will vote differently. They start where they stood on December 10, in the vote that put this government in office. That is a starting point, not a prediction.</p>}
      {picture && <SeatSides at={placeSeats(shown.map((side) => ({ side })))} colors={colors} says={SAY} label={c.result ? "The vote" : "Your call so far"} />}

      {waiting && (
        <>
          <label className="cv-none"><input type="checkbox" checked={none} onChange={(e) => setNone(e.target.checked)} /> {c.none}</label>
          {!none && (
            <ul className="cv-parties">
              {c.parties.map((p) => (
                <li key={p.id}>
                  <span className="cv-name" id={`cv-${p.id}`}><i style={{ background: p.color }} aria-hidden="true" />{p.name} <b>{p.seats}</b></span>
                  <span className="cv-pick" role="group" aria-labelledby={`cv-${p.id}`}>{(["against", "out", "for"] as const).map((s) => <button key={s} type="button" aria-pressed={sides[p.id] === s} onClick={() => setSides({ ...sides, [p.id]: s })}>{SAY[s]}</button>)}</span>
                </li>
              ))}
            </ul>
          )}
          <div className="cv-bar"><p aria-live="polite">{none ? c.none : untouched ? "As on December 10. Move a party to make it yours." : <><b>{n.for} to {n.against}.</b> {passes(n) ? c.pass : c.fail}.</>}</p><button type="button" className="btn cv-go" onClick={lock}>Make this my call</button></div>
        </>
      )}
    </div>
  );
}
