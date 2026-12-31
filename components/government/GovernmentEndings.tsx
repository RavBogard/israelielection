import CalendarLinks from "./CalendarLinks";
import Link from "next/link";
import SourceList from "@/components/SourceList";
import { longDate, mediumDate } from "@/lib/format";
import { israelDate } from "@/lib/home-since";
import { budgetDeadline, budgetElection, coalitionWith, dissolvedOn, endings, fullRoute, placedStep, REGULAR_ELECTION } from "@/lib/government-endings";
import { governmentInOffice as g } from "@/lib/government-in-office";
import { editionPath, locale, type Lang } from "@/lib/i18n";
import { sourceForPath, translatedReference } from "@/lib/reference/catalog";
import { referenceTitle } from "@/lib/reference/title";
import { pageDict, pageText } from "@/lib/i18n/page-text";
import { voteTestStrings } from "./vote-test-strings";
import PageHead from "../PageHead";
import Answers from "@/components/answers/Answers";
import DeadlineBoard from "./DeadlineBoard";
import NextPolls from "./NextPolls";
import EndPath from "./EndPath";
import VoteTest from "./VoteTest";
import { KeyDates, PartnerLeaves } from "@/components/gov-graphics";
import "./government-in-office.css";
import "./government-endings.css";

const BASIS = { law: "Set by law", agreement: "Coalition agreement", reported: "Press reports", calculated: "Our calculation" } as const;
const facts = (lang: Lang): Record<string, string> => ({ "{dissolved}": longDate(dissolvedOn, lang), "{election}": longDate(budgetElection, lang), "{regular}": longDate(REGULAR_ELECTION, lang) });
const fillFacts = (s: string, lang: Lang, extra: Record<string, string> = {}) => Object.entries({ ...facts(lang), ...extra }).reduce((t, [k, v]) => t.replaceAll(k, v), s);

/** The chart's frame: the swearing-in month to the month after a budget-failure election. */
const FROM = Date.parse("2027-01-01"), TO = Date.parse("2027-08-15");
/** "Jan"; in the other editions the calendar's own short month. */
const monthName = (iso: string, lang: Lang) => new Intl.DateTimeFormat(locale(lang), { month: "short", timeZone: "UTC" }).format(new Date(`${iso}T12:00:00Z`));
const at = (iso: string) => ((Date.parse(iso) - FROM) / (TO - FROM)) * 100;
const MONTHS = ["2027-01-01", "2027-02-01", "2027-03-01", "2027-04-01", "2027-05-01", "2027-06-01", "2027-07-01", "2027-08-01"];

/** Four clocks on one calendar. Numbers on the chart key the list below it, which carries every word. */
function Clocks({ today, lang }: { today: string; lang: Lang }) {
  const t = pageText(lang);
  const lanes = endings.lanes.map((l) => ({ ...l, steps: l.steps.map(placedStep) }));
  const numbered = lanes.flatMap((l) => l.steps.map((s) => ({ ...s, lane: l.id, title: l.title }))).sort((a, b) => a.date.localeCompare(b.date));
  const num = (lane: string, date: string) => numbered.findIndex((s) => s.lane === lane && s.date === date) + 1;
  return (
    <figure className="ge-clocks" data-testid="clocks">
      <div className="ge-chart" aria-hidden="true">
        <div className="ge-months">{MONTHS.map((m) => <span key={m} style={{ insetInlineStart: `${at(m)}%` }}>{monthName(m, lang)}</span>)}</div>
        <div className="ge-plot">
          {MONTHS.map((m) => <i key={m} className="ge-grid" style={{ insetInlineStart: `${at(m)}%` }} />)}
          {today >= "2027-01-01" && today <= "2027-08-15" && <i className="ge-today" style={{ insetInlineStart: `${at(today)}%` }} />}
          <i className="ge-end" style={{ insetInlineStart: `${at(budgetDeadline)}%` }} />
          <i className="ge-after" style={{ insetInlineStart: `${at(budgetDeadline)}%`, inlineSize: `${at(budgetElection) - at(budgetDeadline)}%` }} />
          {lanes.map((l) => (
            <div className="ge-lane" key={l.id}>
              <span className="ge-lt">{t(l.title)}</span>
              {l.steps.map((s) => <b key={s.date} className={s.basis} style={{ insetInlineStart: `${at(s.date)}%` }}>{num(l.id, s.date)}</b>)}
            </div>
          ))}
        </div>
      </div>
      <ol className="ge-keys">
        {numbered.map((s, i) => <li key={s.lane + s.date}><b className={`ge-num ${s.basis}`}>{i + 1}</b><time dateTime={s.date}>{s.approx ? t("About {0}", mediumDate(s.date, lang)) : mediumDate(s.date, lang)}</time><span>{t("{0}: {1}.", t(s.title), t(s.short))} <em>{t(BASIS[s.basis])}</em></span></li>)}
      </ol>
      <figcaption>{t("The heavy line is the budget deadline, {0}. If it is missed, the shaded stretch is the election campaign, ending on {1}.", mediumDate(budgetDeadline, lang), longDate(budgetElection, lang))} {t(endings.lanesNote)}</figcaption>
      <SourceList list={endings.lanesSources} lang={lang} />
    </figure>
  );
}

/** The articles behind the dates on the calendar. An edition links only those it has. */
const BACKGROUND = ["/issues/haredi-draft", "/how-it-works/minority-government", "/issues/economy", "/how-it-works/forming-a-government"];

/** /government/how-it-could-end: the votes, the routes, the calendar and what would steady the government. */
export default function GovernmentEndings({ now, lang = "en" }: { now: number; lang?: Lang }) {
  const t = pageText(lang);
  const to = (path: string) => editionPath(path, lang) ?? path;
  const background = BACKGROUND.filter((path) => lang === "en" || translatedReference(path, lang)?.state === "ready");
  return (
    <div className="wrap article-page gov">
      <PageHead title={t(endings.title)} standfirst={t(endings.standfirst)} />
      <div className="gio ge" data-testid="government-endings">
        <DeadlineBoard lang={lang} today={israelDate(now)} />
        <Answers page="/government/how-it-could-end" today={israelDate(now)} lang={lang} />
        <section aria-labelledby="ge-record">
          <h2 id="ge-record">{t("Every deadline, kept and missed")}</h2>
          <KeyDates lang={lang} today={israelDate(now)} heading={false} />
          <CalendarLinks lang={lang} />
        </section>
        <EndPath lang={lang} />
        <p className="ge-next"><Link href={to("/coalition-builder/get-to-may-9")}>{t("Play “Get to May 9”")}</Link></p>
        <VoteTest dict={pageDict(lang, voteTestStrings())} lang={lang} />
        <PartnerLeaves lang={lang} />

        <section aria-labelledby="ge-routes">
          <h2 id="ge-routes">{t("Six ways it could go, and what follows")}</h2>
          <ol className="ge-routes">
            {endings.routes.map((r) => fullRoute(r)).map((r) => (
              <li key={r.id}>
                <div><h3>{t(r.title)}</h3><p className="gio-need">{t(r.need)}</p><p>{t(r.text)}</p></div>
                <div className="ge-then"><p className="ge-happens">{t(r.happens)}</p><p>{fillFacts(t(r.after), lang)}</p></div>
                <SourceList list={r.sources} lang={lang} />
              </li>
            ))}
          </ol>
          <p className="gio-lead ge-lead">{t("In every case the outgoing government keeps running the country until a new one is formed.")}</p>
        </section>

        <NextPolls lang={lang} />

        <section aria-labelledby="ge-spring">
          <h2 id="ge-spring">{t("Why the spring is the test")}</h2>
          <p className="gio-lead">{t("The coalition agreement bars the final budget votes until the Basic Law on service passes. A fight over the draft can therefore run out the budget clock.")}</p>
          <Clocks today={israelDate(now)} lang={lang} />
          {background.length > 0 && <p className="ge-next">{background.map((path) => <Link key={path} href={to(path)}>{referenceTitle(sourceForPath(path)!, lang)}</Link>)}</p>}
          <details><summary>{t("Why some reports say May 4 or May 8")}</summary><p>{t(endings.deadline.text)}</p><SourceList list={endings.deadline.sources} lang={lang} /></details>
        </section>

        <section aria-labelledby="ge-arab">
          <h2 id="ge-arab">{t("The votes from outside")}</h2>
          <p>{t(endings.arabLists.text)}</p>
          <SourceList list={endings.arabLists.sources} lang={lang} />
        </section>

        <section aria-labelledby="ge-steady">
          <h2 id="ge-steady">{t("What would steady it")}</h2>
          <ul className="gio-exits">
            {endings.steadier.map((s) => <li key={s.title}><h3>{t(s.title)}</h3><p>{fillFacts(t(s.text), lang, s.add ? { "{total}": String(coalitionWith(s.add)) } : {})}</p><SourceList list={s.sources} lang={lang} /></li>)}
          </ul>
        </section>
        <p className="ge-next"><Link href={to("/government")}>{t("The government in office")}</Link> <Link href={to("/coalition-builder")}>{t("Try other coalitions in the Coalition Builder")}</Link> <Link href={to("/widgets")}>{t("Put this countdown on your site")}</Link></p>
        <p className="gio-checked">{t("Checked {0}, on the factions as of {1}. This page gives no odds.", mediumDate(endings.checked, lang), mediumDate(g.checked, lang))}</p>
      </div>
    </div>
  );
}
