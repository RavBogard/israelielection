"use client";
import { useToday } from "@/components/gov-graphics/useToday";
import { mediumDate } from "@/lib/format";
import { daysBetween, plusDays } from "@/lib/gov-days";
import { locale, type Lang } from "@/lib/i18n";
import { GOV_GRAPHICS } from "@/lib/i18n/gov-graphics";

export type Deadline = { id: string; date: string; approx: boolean; basis: "law" | "agreement" | "reported"; status: "done" | "missed" | "ahead"; title: string; ifMissed: string };

/**
 * The government's time on one calendar: a box for every day from its swearing-in to the last day for a budget, a column
 * for every week from Sunday. Days gone by are filled, so it fills by itself, and the dates that could end the government
 * stand on it. It follows the reader's day in Israel, so a widget left open never counts from an old date. No odds.
 */
export default function DeadlineCalendar({ lang, rendered, from, to, items, heading, caption, missed }: { lang: Lang; rendered: string; from: string; to: string; items: Deadline[]; /** Left out for a single date, whose own name is the heading. */ heading?: string; caption: string; missed: string }) {
  const t = GOV_GRAPHICS[lang].dates, today = useToday(rendered), loc = locale(lang), one = items.length === 1, H = heading ? "h2" : "h1";
  const lead = new Date(`${from}T12:00:00Z`).getUTCDay(), days = Array.from({ length: daysBetween(from, to) + 1 }, (_, i) => plusDays(from, i)), weeks = Math.ceil((lead + days.length) / 7);
  const months = days.map((d, i) => ({ d, i })).filter(({ d, i }) => d.endsWith("-01") || (!i && Number(d.slice(8)) < 15)).map(({ d, i }) => ({ d, col: Math.floor((lead + i) / 7) + 1, name: new Intl.DateTimeFormat(loc, { month: "short", timeZone: "UTC" }).format(new Date(`${d}T12:00:00Z`)) }));
  const list = items.map((d) => { const left = daysBetween(today, d.date), open = d.status === "ahead" && left >= 0; return { ...d, left, open, says: open ? (left === 0 ? t.today : `${d.approx ? `${t.about} ` : ""}${t.days(left, left.toLocaleString(loc))}`) : t.state[d.status === "ahead" ? "passed" : d.status] }; });
  const calendar = (
    <figure className="dc-cal">
      <div className="dc-grid" style={{ gridTemplateColumns: `repeat(${weeks}, minmax(0, 1fr))` }} aria-hidden="true">
        {months.map((m) => <span key={m.d} className="dc-m" style={{ gridColumn: `${m.col} / span 4`, gridRow: 1 }}>{m.name}</span>)}
        {days.map((d, i) => {
          const k = list.findIndex((x) => x.date === d), at = { gridColumn: Math.floor((lead + i) / 7) + 1, gridRow: ((lead + i) % 7) + 2 };
          return <i key={d} style={at} className={`${d < today ? "gone" : d === today ? "now" : ""}${k >= 0 ? " due" : ""}`}>{k >= 0 && <b>{one ? "" : (k + 1).toLocaleString(loc)}</b>}</i>;
        })}
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
  return (
    <article className={`dc${one ? " dc-one" : ""}`} data-testid="deadline-board">
      {heading && <h1 className="ew-h">{heading}</h1>}
      {!one && calendar}
      <ol>
        {list.map((d, i) => (
          <li key={d.id}>
            <p className={`dc-left${d.open ? "" : " dc-state"}`}>{!one && <span className="dc-n" aria-hidden="true">{(i + 1).toLocaleString(loc)}</span>}<span className="dc-says">{d.says}</span></p>
            <H className="dc-t">{d.title.replace(/ ([:!?])/g, "\u00a0$1")}</H>
            <p className="dc-when"><time dateTime={d.date}>{d.approx && `${t.about} `}{mediumDate(d.date, lang)}</time>. {t.basis[d.basis]}.</p>
            {one && calendar}
            {d.status !== "done" && <p className="dc-if"><b>{missed}</b> {d.ifMissed}</p>}
          </li>
        ))}
      </ol>
    </article>
  );
}
