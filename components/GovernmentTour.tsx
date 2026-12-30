import Link from "next/link";
import type { ReactNode } from "react";
import { BudgetLink, KeyDates, SeatsByRole, TensionMap } from "@/components/gov-graphics";
import { factionName } from "@/components/gov-graphics/names";
import Src from "@/components/gov-graphics/Src";
import SeatBar from "@/components/SeatBar";
import { longDate } from "@/lib/format";
import { governmentInOffice as g, shortOfMajority, stepState, type Role } from "@/lib/government-in-office";
import { editionPath, locale, type Lang } from "@/lib/i18n";
import chrome from "@/lib/i18n/chrome";
import { fill, TOUR } from "@/lib/i18n/government-tour";
import { PERSON_NAMES } from "@/lib/i18n/standing-home";
import "./government-tour.css";

/**
 * The government in office in five questions, each a figure and a sentence or two: who governs, how it does so without
 * a majority, where its partners disagree, how the draft and the budget are tied, and how it could end. Reads down one
 * page. Every figure draws on the hand-checked record, so /start shows it only while that record is the one in force.
 */
export default function GovernmentTour({ lang = "en", today }: { lang?: Lang; today: string }) {
  const t = TOUR[lang], n = (x: number) => x.toLocaleString(locale(lang));
  const named = (role: Role) => new Intl.ListFormat(locale(lang), { type: "conjunction" }).format(g.factions.filter((f) => f.role === role).map((f) => factionName(f.id, lang)));
  const budget = g.dates.find((d) => d.id === "budget");
  const words = {
    pm: PERSON_NAMES[g.pm]?.[lang] ?? g.pm, sworn: longDate(g.sworn, lang), n: n(g.factions.filter((f) => f.role === "coalition").length),
    support: named("support"), abstained: lang === "en" ? named("abstained").replace("Joint List", "the Joint List") : named("abstained"), utj: factionName("utj", lang), budget: budget ? longDate(budget.date, lang) : "",
  };
  const votes = [["f", g.vote.for, "var(--ink)"], ["a", g.vote.against, "var(--sheet)"], ["ab", g.vote.abstained, "var(--line-2)"], ["ms", g.vote.absent, "var(--ink-3)"]] as const;
  const steps: { id: string; h: string; figure: ReactNode; text: string }[] = [
    { id: "who", h: t.who, figure: <SeatsByRole lang={lang} />, text: t.whoT },
    {
      id: "how", h: t.how, text: shortOfMajority() > 0 ? t.howT : t.howM,
      figure: (
        <figure className="gg gt-vote">
          <figcaption className="gg-h">{t.vote}</figcaption>
          <SeatBar size="l" majority={null} label={votes.map(([k, v]) => `${t[k]}: ${n(v)}`).join("; ")} segments={votes.map(([k, v, color]) => ({ key: k, seats: v, color, className: `gt-${k}` }))} />
          <ul className="fig-key">{votes.map(([k, v, color]) => <li key={k}><span className={`gt-sw gt-${k}`} style={{ background: color }} aria-hidden="true" />{t[k]} <b>{n(v)}</b></li>)}</ul>
          <Src list={[g.vote.source]} lang={lang} />
        </figure>
      ),
    },
    { id: "clash", h: t.clash, figure: <TensionMap lang={lang} heading={false} />, text: t.clashT },
    { id: "tie", h: t.tie, figure: <BudgetLink lang={lang} today={today} />, text: t.tieT },
    { id: "end", h: t.end, figure: <KeyDates lang={lang} today={today} past={false} ids={["raam", "budget-submit", "service-law", "budget"]} />, text: budget && stepState(budget, today) === "ahead" ? t.endT : t.endN },
  ];
  const local = (path: string) => editionPath(path, lang) ?? path;
  // The government page is written up in English only so far, so other editions link there and say so.
  const english = lang !== "en";
  return (
    <div className="gov-tour" data-testid="gov-tour">
      <ol>
        {steps.map((s) => (
          <li key={s.id} id={s.id}>
            <h2>{s.h}</h2>
            {s.figure}
            <p className="gt-text">{fill(s.text, words)}</p>
          </li>
        ))}
      </ol>
      <ul className="gt-next">
        <li><Link href={english ? "/government?original=en" : "/government"} hrefLang={english ? "en" : undefined}>{t.more}</Link>{english && ` ${chrome[lang].inEnglish}`}</li>
        <li><Link href={local("/issues/haredi-draft")}>{t.draft}</Link></li>
        <li><Link href={local("/parties")}>{t.parties}</Link></li>
      </ul>
      <p className="fig-src">{fill(t.checked, { d: longDate(g.checked, lang) })}</p>
    </div>
  );
}
