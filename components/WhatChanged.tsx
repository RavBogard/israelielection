import { mediumDate } from "@/lib/format";
import type { Lang } from "@/lib/i18n";
import { EVENT_LINES, WHAT_CHANGED } from "@/lib/i18n/what-changed";
import { recent } from "@/lib/timeline-26";
import "./what-changed.css";

/**
 * The three newest events of the government's record, newest first, each dated, sourced and linked to the part of the
 * page it bears on (Daniel, 2026-12-30). They come from data/timeline-26.json, so adding an event there updates this.
 */
export default function WhatChanged({ lang = "en", page, today }: { lang?: Lang; page: "home" | "government"; /** YYYY-MM-DD in Israel. */ today: string }) {
  const events = recent.events.filter((e) => e.date <= today).slice(-3).reverse();
  if (!events.length) return null;
  return (
    <section className="what-changed" aria-labelledby="wc-h" data-testid="what-changed">
      <h2 id="wc-h">{WHAT_CHANGED[lang]}</h2>
      <ol>
        {events.map((e) => {
          const line = EVENT_LINES[e.source.url], english = line?.text.en ?? e.text, own = lang === "en" ? english : line?.text[lang], attrs = own ? {} : { lang: "en", dir: "ltr" as const };
          return (
            <li key={e.source.url}>
              <time dateTime={e.date}>{mediumDate(e.date, lang)}</time>
              <p {...attrs}>{line ? <a href={line[page]}>{own ?? english}</a> : own ?? english}</p>
              <a className="wc-src" href={e.source.url} hrefLang={lang === "en" ? undefined : "en"}><bdi lang="en">{e.source.name}</bdi></a>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
