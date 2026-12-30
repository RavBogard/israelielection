"use client";
import { mediumDate } from "@/lib/format";
import { daysBetween } from "@/lib/gov-days";
import { locale, type Lang } from "@/lib/i18n";
import { GOV_GRAPHICS } from "@/lib/i18n/gov-graphics";
import { useToday } from "@/components/gov-graphics/useToday";

type Item = { id: string; date: string; approx: boolean; basis: "law" | "agreement" | "reported"; status: "done" | "missed" | "ahead"; title: string; ifMissed: string };

/** The countdown follows the reader's day in Israel, so a cached page or a widget left open never counts from an old date. */
export default function DeadlineCards({ lang, rendered, items, missed, title: H }: { title: "h2" | "h3"; lang: Lang; rendered: string; items: Item[]; /** Null leaves the consequences out. */ missed: string | null }) {
  const t = GOV_GRAPHICS[lang].dates, today = useToday(rendered);
  return (
    <ol className="db-cards">
      {items.map((d) => {
        const left = daysBetween(today, d.date), open = d.status === "ahead" && left >= 0, state = d.status === "ahead" ? "passed" : d.status;
        return (
          <li key={d.id}>
            <p className={`db-left${open ? "" : " db-state"}`}>{open ? <>{d.approx && left > 0 && <small>{t.about} </small>}{left === 0 ? t.today : t.days(left, left.toLocaleString(locale(lang)))}</> : t.state[state]}</p>
            <H className="db-t">{d.title.replace(/ ([:!?])/g, "\u00a0$1")}</H>
            <p className="db-when"><time dateTime={d.date}>{d.approx && `${t.about} `}{mediumDate(d.date, lang)}</time> <span>{t.basis[d.basis]}</span></p>
            {missed && d.status !== "done" && <p className="db-if"><b>{missed}</b> {d.ifMissed}</p>}
          </li>
        );
      })}
    </ol>
  );
}
