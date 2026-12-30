"use client";
import type { ReactNode } from "react";
import { shortDate } from "@/lib/format";
import { daysBetween } from "@/lib/gov-days";
import { locale, type Lang } from "@/lib/i18n";
import { GOV_GRAPHICS } from "@/lib/i18n/gov-graphics";
import { useToday } from "./useToday";

type Item = { id: string; date: string; title: string; basis: "law" | "agreement" | "reported"; approx?: boolean; status: "done" | "missed" | "ahead" };

export default function KeyDatesChart({ lang, rendered, heading, past, dates, children }: { lang: Lang; rendered: string; heading: boolean; past: boolean; dates: Item[]; children: ReactNode }) {
  const t = GOV_GRAPHICS[lang].dates, n = (x: number) => x.toLocaleString(locale(lang)), today = useToday(rendered);
  const ahead = dates.filter((d) => d.status === "ahead" && d.date >= today), due = dates.filter((d) => !ahead.includes(d));
  const max = Math.max(1, ...ahead.map((d) => daysBetween(today, d.date)));
  const title = (d: Item) => t.titles[d.id] ?? (lang === "en" ? d.title : <span lang="en" dir="ltr">{d.title}</span>);
  const when = (d: Item) => <time dateTime={d.date}>{d.approx && `${t.about} `}{shortDate(d.date, lang)}</time>;
  const bases = (["law", "agreement", "reported"] as const).filter((b) => ahead.some((d) => d.basis === b));
  return (
    <figure className="gg gg-dates" data-testid="gg-dates">
      {heading && <figcaption className="gg-h">{t.title}</figcaption>}
      {bases.length > 0 && <ul className="fig-key">{bases.map((b) => <li key={b}><span className={`gg-sw gg-b-${b}`} aria-hidden="true" />{t.basis[b]}</li>)}</ul>}
      <ol className="gg-count-rows">
        {ahead.map((d) => {
          const left = daysBetween(today, d.date);
          return (
            <li key={d.id}>
              <span className="gg-lab">{title(d)}<small>{when(d)}{lang === "zh" ? "，" : lang === "ar" || lang === "fa" ? "، " : ", "}{t.basis[d.basis]}</small></span>
              <span className="gg-track" aria-hidden="true"><span className={`gg-bar gg-b-${d.basis}`} style={{ inlineSize: `${(left / max) * 100}%` }} /></span>
              <b className="gg-days">{left === 0 ? t.today : t.days(left, n(left))}</b>
            </li>
          );
        })}
      </ol>
      {past && due.length > 0 && (
        <div className="gg-past">
          <p className="gg-past-h">{t.past}</p>
          <ul>{due.map((d) => { const s = d.status === "ahead" ? "passed" : d.status; return <li key={d.id}><span className="gg-lab">{title(d)}<small>{when(d)}</small></span><b className={`gg-state ${s}`}>{t.state[s]}</b></li>; })}</ul>
        </div>
      )}
      {children}
    </figure>
  );
}
