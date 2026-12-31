"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { preload } from "react-dom";
import type { HallData } from "@/lib/hall/build";
import type { HallWords } from "@/lib/hall/words";
import { editionPath, type Lang } from "@/lib/i18n";
import "@/components/own-words.css";
import "./living-hall.css";

type Shown = "floor" | "time" | "past" | "today" | "maybe" | "hint" | "pick" | "why" | "whyLong" | "close" | "details" | "about" | "full" | "failed" | "again" | "send";

/**
 * The hall of 120 seats at the top of the home page: swipe it to move through time, hold a party to carry it, tap a seat
 * to see who sits there. The words of today arrive in the page itself; the figures (engine.js) and the rest of the record
 * (app/api/hall) load after it, so a slow phone reads first and watches second. The engine owns everything inside this
 * frame once it starts, so nothing here may change with state except the two notices.
 */
export default function LivingHall({ lang, first, words: t, guest, opens, children }: { /** Open on this moment, not on today, though the address is the home page's. */ opens?: string; lang: Lang; /** In a widget on another site: the moment to open on (engine.js). */ guest?: { start: string; site: string }; first: { when: string; title: string; text: string; era: "past" | "now" | "maybe" }; words: Pick<HallWords, Shown>; children?: ReactNode }) {
  const root = useRef<HTMLDivElement>(null), [tries, setTries] = useState(0), [failed, setFailed] = useState(false), url = `/api/hall/${lang}`, start = guest?.start, site = guest?.site, home = editionPath("/", lang)!;
  preload(url, { as: "fetch", crossOrigin: "anonymous" });
  useEffect(() => {
    let stop: (() => void) | undefined, left = false;
    Promise.all([import("./engine"), fetch(url).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json() as Promise<HallData>; })])
      .then(([{ mountHall }, data]) => { if (!left && root.current) stop = mountHall(root.current, data, home, start != null && site ? { start, site } : null); })
      .catch(() => { if (!left) setFailed(true); });
    return () => { left = true; stop?.(); };
  }, [url, home, tries, start, site]);
  return (
    <div className="lh" ref={root} data-era={first.era} data-opens={opens} data-testid="living-hall">
      <div className="lh-box">
        <div id="hall-words" aria-live="polite">
          <div id="hall-line"><p id="hall-when">{first.when}</p><button type="button" id="hall-why">{t.why}</button></div>
          <h1 id="hall-title">{first.title}</h1>
          <p id="hall-sub">{first.text}</p>
        </div>
        <div id="hall-stage">
          <canvas id="hall-floor" role="img" aria-label={t.floor} />
          <div id="hall-marks" />
          <div id="hall-mid"><b id="hall-num" /><span id="hall-numl" /></div>
          <div id="hall-tip" hidden />
          <div id="hall-switch" hidden />
          {failed && <p className="lh-failed" role="status">{t.failed} <button type="button" onClick={() => { setFailed(false); setTries((n) => n + 1); }}>{t.again}</button></p>}
        </div>
        <div id="hall-time" role="group" aria-label={t.time}>
          <div id="hall-eras"><button type="button" data-e="past" aria-pressed={first.era === "past"}>{t.past}</button><button type="button" data-e="now" aria-pressed={first.era === "now"}>{t.today}</button><button type="button" data-e="maybe" aria-pressed={first.era === "maybe"}>{t.maybe}</button></div>
          <div id="hall-track"><div id="hall-rail" /><i id="hall-needle" /></div>
          <div id="hall-hint">{t.hint}</div>
        </div>
        <div id="hall-strip"><button type="button" id="hall-ask">{t.pick}</button><button type="button" id="hall-send"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V3M7 8l5-5 5 5M5 12v8h14v-8" /></svg><span aria-live="polite">{t.send}</span></button><div id="hall-chips" /></div>
      </div>
      <div className="lh-foot"><div id="hall-us" hidden />{children}<button type="button" id="hall-full" hidden>{t.full}</button><button type="button" id="hall-about">{t.about}</button></div>
      <div id="hall-veil" hidden />
      <div id="hall-sheet" role="dialog" aria-modal="true" aria-label={t.details} tabIndex={-1} inert><button type="button" id="hall-close" aria-label={t.close} /><div id="hall-body" /></div>
    </div>
  );
}
