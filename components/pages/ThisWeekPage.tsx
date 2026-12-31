import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { KeyDates } from "@/components/gov-graphics";
import CalendarLinks from "@/components/government/CalendarLinks";
import PageHead from "@/components/PageHead";
import Bills from "@/components/bills/Bills";
import WeekNews from "@/components/news/WeekNews";
import EmailSignup from "@/components/weekly/EmailSignup";
import { SourceItems } from "@/components/SourceList";
import { mediumDate, shortDate } from "@/lib/format";
import { plusDays, todayInIsrael } from "@/lib/gov-days";
import { keyDates } from "@/lib/gov-graphics";
import { editionPath, locale, type Lang } from "@/lib/i18n";
import { KNESSET_TEXT } from "@/lib/i18n/knesset";
import { pageText } from "@/lib/i18n/page-text";
import type { PageText } from "@/lib/i18n/page-text-client";
import { votes } from "@/lib/knesset";
import { agenda, committeeName, COMMITTEES, sessionUrl, TOPICS, weekView, type Meeting, type Watched } from "@/lib/knesset-agenda";
import "./this-week.css";

export const THIS_WEEK_META = {
  title: "This week in the Knesset",
  description: "The committee meetings coming up in the Knesset, which ones matter for the courts, the police, the budget and the draft, and why.",
};
/** Words a page shows only for some weeks, committees or subjects; the translation test asks for all of them. */
export const thisWeekStrings = (): string[] => [
  ...Object.values(THIS_WEEK_META), ...TOPICS.flatMap((t) => [t.label, t.why]), ...Object.values(COMMITTEES), "A Knesset committee",
  "{0} committee meetings are announced for {1}. The {2} in color deal with the courts, the police, the budget, the draft or another subject this site follows.",
  "{0} committee meetings are announced for {1}.", "No committee meetings are announced yet for {0}.", "1 more meeting", "{0} more meetings", "{0} meetings", "1 meeting", "Nothing announced",
  "The Knesset's schedule could not be read since {0}, so meetings may have moved.", "Further ahead", "Closed to the public", "Title not published",
];

const VOTES = 5;
const paint = (id: string) => ({ "--topic": `var(--tw-${id})` }) as CSSProperties;

function Title({ m, lang, t }: { m: Meeting; lang: Lang; t: PageText }) {
  if (!m.items.length) return <>{t("Title not published")}</>;
  return <>{m.items.map((i, n) => {
    const own = lang === "he" || !i.en;
    return <span key={i.he} className="tw-item">{n > 0 && " · "}<bdi lang={own ? "he" : "en"} dir={own ? "rtl" : "ltr"}>{own ? i.he : i.en}</bdi></span>;
  })}</>;
}
const Closed = ({ m, t }: { m: Meeting; t: PageText }) => (m.closed ? <span className="tw-closed"> {t("Closed to the public")}</span> : null);

function Card({ m, lang, t, day }: { m: Watched; lang: Lang; t: PageText; day: string }) {
  // The hand-written notes are in English. The other editions carry the official title and the subject's own reason.
  const note = lang === "en" ? m.note : undefined;
  return (
    <li id={`m-${m.id}`} style={paint(m.topic.id)}>
      <p className="tw-topic">{t(m.topic.label)}</p>
      <h3>{note?.title ?? <Title m={m} lang={lang} t={t} />}</h3>
      <p className="tw-when"><time dateTime={m.at}>{day}, <bdi dir="ltr">{m.at.slice(11)}</bdi></time> · {t(committeeName(m.committee))}<Closed m={m} t={t} /></p>
      <p>{note?.why ?? t(m.topic.why)}</p>
      <p className="fig-src">
        <a href={sessionUrl(m.id)} hrefLang="he">{t("Official agenda (Hebrew)")}</a>
        {note?.sources.length ? <>; <SourceItems list={note.sources} lang={lang} /></> : null}
        {!note?.sources.length && <> · <Link href={editionPath(m.topic.path, lang)!}>{t("Background")}</Link></>}
      </p>
    </li>
  );
}

/** /this-week: the week's committee meetings as a calendar, the ones worth following, the news, the latest votes, the bills and the deadlines ahead. */
export default function ThisWeekPage({ lang = "en", now, headlines }: { lang?: Lang; now?: number; /** The English page passes the live headlines. */ headlines?: ReactNode }) {
  const t = pageText(lang), kt = KNESSET_TEXT[lang], n = (x: number) => x.toLocaleString(locale(lang)), to = (path: string) => editionPath(path, lang)!;
  const today = todayInIsrael(now), week = weekView(today), first = week.days[0].date, last = week.days[4].date;
  const noon = (iso: string) => new Date(`${iso}T12:00:00Z`);
  const fmt = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale(lang), { timeZone: "UTC", ...o });
  const weekday = fmt({ weekday: "long" }), dayName = (iso: string) => `${weekday.format(noon(iso))}, ${shortDate(iso, lang)}`;
  const range = fmt({ month: "long", day: "numeric" }).formatRange(noon(first), noon(last));
  const count = (x: number, one: string, many: string) => (x === 1 ? t(one) : t(many, n(x)));
  const latest = [...votes].sort((a, b) => b.at.localeCompare(a.at) || b.id - a.id).slice(0, VOTES), most = Math.max(...latest.flatMap((v) => [v.for.length, v.against.length]));
  const ahead = keyDates().filter((d) => d.status === "ahead" && d.date >= today && d.date <= plusDays(today, 75)).map((d) => d.id);
  return (
    <div className="wrap tw-page" data-testid="this-week">
      <PageHead title={t("This week in the Knesset")} standfirst={!week.total
        ? t("No committee meetings are announced yet for {0}.", range)
        : week.watch.length > 1 ? t("{0} committee meetings are announced for {1}. The {2} in color deal with the courts, the police, the budget, the draft or another subject this site follows.", n(week.total), range, n(week.watch.length))
        : t("{0} committee meetings are announced for {1}.", n(week.total), range)}>
        {week.stale && <p className="ph-meta" role="status">{t("The Knesset's schedule could not be read since {0}, so meetings may have moved.", mediumDate(agenda.checked, lang))}</p>}
      </PageHead>

      <ol className="tw-week" aria-label={t("The week at a glance")}>
        {week.days.map((d) => (
          <li key={d.date} className={d.date === today ? "today" : undefined}>
            <h2><time dateTime={d.date}>{weekday.format(noon(d.date))} <span>{shortDate(d.date, lang)}</span></time></h2>
            {d.watch.length > 0 && <ul>{d.watch.map((m) => (
              <li key={m.id}><a href={`#m-${m.id}`} style={paint(m.topic.id)}><bdi dir="ltr">{m.at.slice(11)}</bdi><b>{lang === "en" && m.note ? m.note.short : t(m.topic.label)}</b><span>{t(committeeName(m.committee))}</span></a></li>
            ))}</ul>}
            <p>{d.rest.length ? (d.watch.length ? count(d.rest.length, "1 more meeting", "{0} more meetings") : count(d.rest.length, "1 meeting", "{0} meetings")) : !d.watch.length && t("Nothing announced")}</p>
          </li>
        ))}
      </ol>

      {week.watch.length > 0 && (
        <section aria-labelledby="tw-watch">
          <h2 id="tw-watch" className="sec-h">{t("What to watch, and why")}</h2>
          <ul className="tw-cards">{week.watch.map((m) => <Card key={m.id} m={m} lang={lang} t={t} day={dayName(m.at.slice(0, 10))} />)}</ul>
        </section>
      )}
      <WeekNews lang={lang}>{headlines}</WeekNews>

      {week.later.length > 0 && (
        <section aria-labelledby="tw-later">
          <h2 id="tw-later" className="sec-h">{t("Further ahead")}</h2>
          <ul className="tw-cards">{week.later.map((m) => <Card key={m.id} m={m} lang={lang} t={t} day={dayName(m.at.slice(0, 10))} />)}</ul>
        </section>
      )}

      {week.days.some((d) => d.rest.length > 0) && (
        <section aria-labelledby="tw-rest">
          <h2 id="tw-rest" className="sec-h">{t("Everything else on the schedule")}</h2>
          <div className="tw-rest">
            {week.days.filter((d) => d.rest.length > 0).map((d) => (
              <details key={d.date}>
                <summary>{dayName(d.date)} <span>{count(d.rest.length, "1 meeting", "{0} meetings")}</span></summary>
                <ul>{d.rest.map((m) => (
                  <li key={m.id}><bdi dir="ltr">{m.at.slice(11)}</bdi><div><a href={sessionUrl(m.id)} hrefLang="he"><Title m={m} lang={lang} t={t} /></a><small>{t(committeeName(m.committee))}<Closed m={m} t={t} /></small></div></li>
                ))}</ul>
              </details>
            ))}
          </div>
        </section>
      )}

      <section aria-labelledby="tw-votes">
        <h2 id="tw-votes" className="sec-h">{t("The latest votes")}</h2>
        <ul className="fig-key"><li><span className="tw-sw for" aria-hidden="true" />{kt.rest.for}</li><li><span className="tw-sw against" aria-hidden="true" />{kt.rest.against}</li></ul>
        <ol className="tw-votes">
          {latest.map((v) => (
            <li key={v.id}>
              <p><b>{kt.votes[v.id] ?? <bdi lang="he" dir="rtl">{v.title}</bdi>}</b> <time dateTime={v.at.slice(0, 10)}>{shortDate(v.at.slice(0, 10), lang)}</time></p>
              {([["for", v.for.length], ["against", v.against.length]] as const).map(([side, x]) => (
                <div key={side}><span className="tw-sr">{kt.rest[side]}</span><i className={side} style={{ inlineSize: `calc((100% - 44px) * ${x / most})` }} aria-hidden="true" /><b>{n(x)}</b></div>
              ))}
            </li>
          ))}
        </ol>
        <p className="fig-note"><Link href={to("/parliament")}>{t("Every vote, and how each member voted")}</Link></p>
      </section>

      <Bills lang={lang} />

      {ahead.length > 0 && (
        <section aria-labelledby="tw-dates">
          <h2 id="tw-dates" className="sec-h">{t("Deadlines coming up")}</h2>
          <KeyDates lang={lang} today={today} ids={ahead} heading={false} past={false} />
          <CalendarLinks lang={lang} />
        </section>
      )}

      <EmailSignup lang={lang} />

      <section aria-labelledby="tw-how">
        <h2 id="tw-how" className="sec-h">{t("How this page is kept")}</h2>
        <p className="note">{t("Twice a day the site reads the Knesset's published schedule, last on {0}. Times are Israel time. Committees often move or cancel meetings at short notice.", mediumDate(agenda.checked, lang))}</p>
        <p className="note">{t("Meetings are matched to a subject by the words in their official titles. Titles are translated automatically, and the Hebrew agenda is one click away.")}</p>
      </section>
    </div>
  );
}
