"use client";
import { useEffect, useRef, useState } from "react";
import SeatSides from "@/components/SeatSides";
import { passes, readGuess, writeGuess, type Guess } from "@/lib/call-code";
import type { CallView } from "@/lib/calls";
import { placeSeats, tally, type Side } from "@/lib/seat-sides";
import { countShare, countTool } from "@/lib/usage";
import { editionPath, locale, type Lang } from "@/lib/i18n";
import { textFrom, type PageDict } from "@/lib/i18n/page-text-client";
import { CALL_SAY, CALL_WORDS as W } from "./words";
import "./call.css";

const key = (id: string) => `iv-call-${id}`;
const load = (id: string) => { try { return localStorage.getItem(key(id)); } catch { return null; } };
const save = (id: string, code: string | null) => { try { if (code) localStorage.setItem(key(id), code); else localStorage.removeItem(key(id)); } catch {} };

/**
 * A reader's call on a vote that has not happened. It stays on their own device: nothing is sent to the site and no
 * totals are kept, so there is nothing here that could read as odds. A call sent to a friend stays closed until the
 * friend has made one.
 */
export default function CallVote({ call: c, colors, lang = "en", dict = {} }: { call: CallView; colors: string[]; lang?: Lang; /** The words in the page's language. */ dict?: PageDict }) {
  const t = textFrom(dict), SAY: Record<Side, string> = { for: t(CALL_SAY.for), against: t(CALL_SAY.against), out: t(CALL_SAY.out) };
  const [sides, setSides] = useState(c.start), [none, setNone] = useState(false);
  const [mine, setMine] = useState<Guess | null>(null), [theirs, setTheirs] = useState<Guess | null>(null), [note, setNote] = useState("");
  const top = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // The page is the same for everyone; what this reader called, and what a friend sent, are only known in the browser.
    const timer = setTimeout(() => {
      const own = readGuess(c.units, load(c.id));
      setMine(own); setTheirs(readGuess(c.units, new URLSearchParams(location.search).get("from")));
      if (own === "none") setNone(true); else if (own) setSides(own);
    }, 0);
    return () => clearTimeout(timer);
  }, [c.id, c.units]);

  const seatsOf = (g: Record<string, Side>) => c.seats.map((u) => g[u]);
  const words = (g: Guess) => { if (g === "none") return c.none; const n = tally(seatsOf(g)); return t(W.score, passes(n) ? c.pass : c.fail, n.for, n.against); };
  const lock = () => { const g: Guess = none ? "none" : sides; save(c.id, writeGuess(c.units, g)); setMine(g); setNote(""); countTool("call_vote"); top.current?.focus({ preventScroll: true }); top.current?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); };
  const send = async () => {
    const url = `${location.origin}${editionPath(`/call/${c.id}`, lang)}?from=${writeGuess(c.units, mine!)}`, text = t(W.message, c.title);
    try {
      if (navigator.share && matchMedia("(pointer: coarse)").matches) { await navigator.share({ title: c.title, text, url }); countShare("link"); return; }
      await navigator.clipboard.writeText(`${text} ${url}`); countShare("link"); setNote(t(W.copied));
    } catch (e) { if ((e as Error).name !== "AbortError") setNote(url); }
  };

  const shown = c.result ? c.result.sides : seatsOf(sides), n = tally(shown), waiting = !mine && !c.closed, untouched = c.parties.every((p) => sides[p.id] === c.start[p.id]);
  /** How many of the 120 a call put on the right side. */
  const right = (g: Guess) => (g === "none" ? 0 : seatsOf(g).filter((s, i) => s === c.result!.sides[i]).length);
  const verdict = (g: Guess) => {
    if (c.lapsed) return g === "none" ? t(W.noVoteRight) : t(W.noVote);
    if (g === "none") return t(W.wasVote);
    return t(passes(tally(seatsOf(g))) === passes(tally(c.result!.sides)) ? W.right : W.wrong, right(g));
  };
  const over = !!c.result || !!c.lapsed, differ = mine && theirs && mine !== "none" && theirs !== "none" ? c.parties.filter((p) => mine[p.id] !== theirs[p.id]) : [];
  const picture = !(c.lapsed && !c.result) && !(none && !c.result);

  return (
    <div className="cv" data-testid="call-vote">
      <div ref={top} tabIndex={-1} className="cv-top">
        {waiting && theirs && <p className="cv-sent">{t(W.sent)}</p>}
        {mine && !over && (
          <section className="cv-mine" aria-live="polite">
            <h2>{t(W.yours)}</h2>
            <p className="cv-big">{words(mine)}</p>
            {theirs && <><h2>{t(W.theirs)}</h2><p className="cv-big">{words(theirs)}</p>{differ.length > 0 ? <p>{t(W.differ, new Intl.ListFormat(locale(lang)).format(differ.map((p) => p.name)))}</p> : mine !== "none" && theirs !== "none" && <p>{t(W.same)}</p>}</>}
            <p className="cv-acts"><button type="button" className="btn cv-go" onClick={send}>{t(W.send)}</button>{!c.closed && <button type="button" className="btn" onClick={() => { save(c.id, null); setMine(null); setNote(""); }}>{t(W.change)}</button>}</p>
            <p role="status">{note}</p>
            <p className="fig-note">{c.closed ? t(W.passed) : t(W.kept, c.by)}</p>
          </section>
        )}
        {over && (
          <section className="cv-mine">
            <h2>{t(W.happened)}</h2>
            <p className="cv-big">{c.result ? t(W.score, passes(n) ? c.pass : c.fail, n.for, n.against) : c.none}</p>
            {c.result && <p className="fig-src">{c.result.when}. <a href={c.result.url} hrefLang="he">{t(W.record)}</a></p>}
            {mine && <p><b>{t(W.yours)}: {words(mine)}.</b> {verdict(mine)}</p>}
            {theirs && <p><b>{t(W.received)}: {words(theirs)}.</b> {verdict(theirs)}</p>}
          </section>
        )}
        {c.closed && !over && !mine && <p className="cv-sent">{t(W.over)}</p>}
      </div>

      {waiting && <p>{t(W.start)}</p>}
      {picture && <SeatSides at={placeSeats(shown.map((side) => ({ side })))} colors={colors} says={SAY} label={c.result ? t(W.vote) : t(W.soFar)} />}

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
          <div className="cv-bar"><p aria-live="polite">{none ? c.none : untouched ? t(W.untouched) : <><b>{t(W.score2, n.for, n.against)}.</b> {passes(n) ? c.pass : c.fail}.</>}</p><button type="button" className="btn cv-go" onClick={lock}>{t(W.lock)}</button></div>
        </>
      )}
    </div>
  );
}
