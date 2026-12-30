"use client";
import { useId, useState, type ReactNode } from "react";
import { shortDate } from "@/lib/format";
import { daysBetween, plusDays } from "@/lib/gov-days";
import { locale, type Lang } from "@/lib/i18n";
import { GOV_GRAPHICS } from "@/lib/i18n/gov-graphics";
import { strokeVars } from "@/lib/party-colors";
import "@/components/party-stroke.css";
import { useToday } from "./useToday";

type Props = {
  lang: Lang; rendered: string; heading: boolean; children: ReactNode;
  sworn: string; framework: string; committee: string; submit: string; law: string; lawPassed: boolean; budget: string; budgetPassed: boolean; dissolves: string; released: string; billFirst: string; billLast: string; window: number;
};

export default function BudgetLinkChart({ lang, rendered, heading, children, sworn, framework, committee, law, lawPassed, budget, dissolves, released, billFirst, billLast, window: agreed }: Props) {
  const t = GOV_GRAPHICS[lang].link, n = (x: number) => x.toLocaleString(locale(lang)), d = (iso: string) => shortDate(iso, lang);
  const today = useToday(rendered), id = useId();
  // A law that is late cannot pass on a day already gone, so the slider starts at the later of the deadline and today.
  const first = today > law && today <= budget ? today : law, span = Math.max(0, daysBetween(first, budget));
  const [slip, setSlip] = useState(0);
  const pass = plusDays(first, Math.min(slip, span)), left = Math.max(0, daysBetween(pass, budget));
  const total = daysBetween(sworn, billLast), at = (iso: string) => `${(Math.min(total, Math.max(0, daysBetween(sworn, iso))) / total) * 100}%`;
  // UTJ's release only happens if the law is still missing on that day, so its bar is an outline until the slider gets there.
  const isReleased = !lawPassed && pass >= released;
  const rows = [
    { key: "committee", label: t.committee, from: framework, to: committee },
    { key: "blocked", label: t.blocked, from: sworn, to: pass },
    { key: "open", label: t.open, from: pass, to: budget },
    ...(lawPassed ? [] : [{ key: isReleased ? "released on" : "released", label: t.released, from: released, to: budget, when: t.since(d(released)) }]),
    { key: "bill", label: t.bill, from: billFirst, to: billLast },
  ];
  // Three fixed cases to read without touching the slider: on time, the day after UTJ's release, and the last day.
  const cases = [...new Set([law, plusDays(released, 1), budget])].filter((c) => c >= first && c <= budget);
  const daysWord = GOV_GRAPHICS[lang].dates.days;
  const outcome = left > 0 ? t.left(left, n(left)) : t.none, also = isReleased && left > 0 ? t.releasedToo : null;
  return (
    <figure className="gg gg-link" data-testid="gg-link">
      {heading && <figcaption className="gg-h">{lawPassed ? t.passed : t.title(n(agreed))}</figcaption>}
      {!lawPassed && span > 0 && (
        <div className="gg-slide">
          <div className="gg-cases" role="group" aria-label={t.slider}>
            {cases.map((c) => { const k = Math.max(0, daysBetween(c, budget)); return <button key={c} type="button" aria-pressed={pass === c} onClick={() => setSlip(daysBetween(first, c))}>{d(c)}<b>{daysWord(k, n(k))}</b></button>; })}
          </div>
          <label htmlFor={id}>{t.slider}{t.slider.endsWith("־") ? "" : " "}<b>{d(pass)}</b>{pass === law && <span>, {t.due}</span>}</label>
          <input id={id} type="range" min={0} max={span} step={1} value={Math.min(slip, span)} onChange={(e) => setSlip(Number(e.target.value))} aria-valuetext={`${d(pass)}, ${outcome}${also ? `, ${also}` : ""}`} />
          <output htmlFor={id} className="gg-left">{outcome}{also && <small>{also}</small>}</output>
        </div>
      )}
      <ol className="gg-rows">
        {rows.map((r) => (
          <li key={r.key} className={`gg-row ${r.key}${r.key.startsWith("released") ? " pstroke" : ""}`} style={r.key.startsWith("released") ? strokeVars("utj") : undefined}>
            <span className="gg-lab">{r.label}<small>{"when" in r ? r.when : t.from(d(r.from), d(r.to))}</small></span>
            <span className="gg-track" aria-hidden="true">
              {r.from < r.to && <span className="gg-bar" style={{ insetInlineStart: at(r.from), inlineSize: `calc(${at(r.to)} - ${at(r.from)})` }} />}
              <i className="gg-end" style={{ insetInlineStart: at(dissolves) }} />
              {today >= sworn && today <= billLast && <i className="gg-now" style={{ insetInlineStart: at(today) }} />}
            </span>
          </li>
        ))}
      </ol>
      <ul className="fig-key">
        <li><i className="gg-k gg-end" aria-hidden="true" />{t.ends(d(dissolves))}</li>
        {today <= billLast && <li><i className="gg-k gg-now" aria-hidden="true" />{t.today}, {d(today)}</li>}
      </ul>
      <p className="fig-note">{t.note}</p>
      {children}
    </figure>
  );
}
