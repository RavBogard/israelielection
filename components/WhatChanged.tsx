import { mediumDate } from "@/lib/format";
import type { Lang } from "@/lib/i18n";
import { EVENT_LINES, WHAT_CHANGED } from "@/lib/i18n/what-changed";
import { pageText } from "@/lib/i18n/page-text";
import { recent } from "@/lib/timeline-26";
import SinceLastVisit from "./SinceLastVisit";
import "./what-changed.css";

const FIRST = 3, MOST = 8;

/**
 * The three newest events of the government's record, newest first, each dated, sourced and linked to the part of the
 * page it bears on (Daniel, 2026-12-30). They come from data/timeline-26.json, so adding an event there updates this.
 * A returning reader also sees the others added since their last visit, up to MOST.
 */
export default function WhatChanged({ lang = "en", today }: { lang?: Lang; /** YYYY-MM-DD in Israel. */ today: string }) {
  // Past the first three, an edition offers only events it has in its own words.
  const events = recent.events.filter((e) => e.date <= today).slice(-MOST).reverse().filter((e, i) => i < FIRST || lang === "en" || EVENT_LINES[e.source.url]?.text[lang]);
  const t = pageText(lang);
  if (!events.length) return null;
  return (
    <section className="what-changed" aria-labelledby="wc-h" data-testid="what-changed">
      <h2 id="wc-h">{WHAT_CHANGED[lang]}</h2>
      <SinceLastVisit lang={lang} first={FIRST} words={{ mark: t("New"), line: t("New since your last visit on {0}: {1}", "{0}", "{1}"), none: t("Nothing new here since your last visit on {0}.", "{0}") }}
        items={events.map((e) => {
          const line = EVENT_LINES[e.source.url], english = line?.text.en ?? e.text, own = lang === "en" ? english : line?.text[lang], attrs = own ? {} : { lang: "en", dir: "ltr" as const };
          return { id: e.source.url, node: (
            <>
              <time dateTime={e.date}>{mediumDate(e.date, lang)}</time>
              <p {...attrs}>{line ? <a href={line.home}>{own ?? english}</a> : own ?? english}</p>
              <a className="wc-src" href={e.source.url} hrefLang={lang === "en" ? undefined : "en"}><bdi lang="en">{e.source.name}</bdi></a>
            </>
          ) };
        })} />
    </section>
  );
}
