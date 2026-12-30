import { SourceItems } from "@/components/SourceList";
import { CHECKED, type Weekly } from "@/lib/weekly";
import "./weekly.css";

/** One issue's text, as it also goes out by email. English only. */
export default function WeeklyIssue({ w, level = 2 }: { w: Weekly; level?: 2 | 3 }) {
  const H = `h${level}` as "h2" | "h3", most = Math.max(1, ...(w.figure?.rows.flatMap((r) => [r.for, r.against]) ?? []));
  return (
    <div className="wk-issue" lang="en" dir="ltr">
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
      <p className="fig-src wk-checked">{CHECKED}</p>
    </div>
  );
}
