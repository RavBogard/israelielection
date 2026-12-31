import Link from "next/link";
import { SourceItems } from "@/components/SourceList";
import { longDate } from "@/lib/format";
import { findMoment } from "@/lib/hall/moments";
import { hallData } from "@/lib/hall/build";
import { israelDate } from "@/lib/home-since";
import { resultsNow } from "@/lib/results-live";
import { CHECKED, type Weekly } from "@/lib/weekly";
import { BOX, weekSteps } from "@/lib/weekly-seats";
import SendThis from "./SendThis";
import WeekSeats from "./WeekSeats";
import "./weekly.css";

/** One issue's text, as it also goes out by email. English only. */
export default function WeeklyIssue({ w, level = 2 }: { w: Weekly; level?: 2 | 3 }) {
  const H = `h${level}` as "h2" | "h3", most = Math.max(1, ...(w.figure?.rows.flatMap((r) => [r.for, r.against]) ?? []));
  const week = weekSteps(w), next = w.next;
  // A date ahead leaves the 120 seats once it has passed, and the link to it goes too.
  const ahead = next?.moment && findMoment(hallData("en", israelDate(resultsNow())), next.moment);
  return (
    <div className="wk-issue" lang="en" dir="ltr">
      {week && <WeekSeats steps={week.steps} colors={week.colors} box={BOX} />}
      {w.figure && (
        <figure>
          <figcaption>{w.figure.title}</figcaption>
          <ol>
            {w.figure.rows.map((r) => (
              <li key={r.label}>
                <p>{r.label}</p>
                {([["for", r.for], ["against", r.against]] as const).map(([side, n]) => <div key={side}><i className={side} style={{ inlineSize: `calc((100% - 108px) * ${n / most})` }} aria-hidden="true" /><b>{n}</b> {side}</div>)}
              </li>
            ))}
          </ol>
          {w.figure.note && <p className="fig-note">{w.figure.note}</p>}
        </figure>
      )}
      {w.sections.map((s) => (
        <section key={s.heading}>
          <H>{s.heading}</H>
          {s.items.map((i) => <div key={i.text} className="wk-item"><p>{i.text}</p>{i.sources && i.sources.length > 0 && <p className="fig-src"><SourceItems list={i.sources} lang="en" /></p>}</div>)}
        </section>
      ))}
      {next && (
        <section className="wk-next">
          <H>The next date that matters</H>
          <p className="wk-date">{next.about && "About "}<time dateTime={next.date}>{longDate(next.date)}</time></p>
          <div className="wk-item"><p><b>{next.title}</b> {next.text}</p>{ahead && <p><Link href={`/seats/${next.moment}`}>See both answers in the 120 seats</Link></p>}<p className="fig-src"><SourceItems list={next.sources} lang="en" /></p></div>
        </section>
      )}
      {w.question && <section className="wk-ask"><H>One question to talk about</H><p>{w.question}</p></section>}
      <SendThis title={w.title} path={`/news/${w.date}`} />
      <p className="fig-src wk-checked">{CHECKED}</p>
    </div>
  );
}
