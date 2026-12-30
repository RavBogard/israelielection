import Link from "next/link";
import { longDate, mediumDate, shortDate } from "@/lib/format";
import { israelDate } from "@/lib/home-since";
import { budgetDeadline, budgetElection, coalitionWith, dissolvedOn, endings, fullRoute, placedStep, REGULAR_ELECTION } from "@/lib/government-endings";
import { governmentInOffice as g } from "@/lib/government-in-office";
import type { GovSource } from "@/lib/government-in-office";
import PageHead from "../PageHead";
import EndPath from "./EndPath";
import VoteTest from "./VoteTest";
import { PartnerLeaves } from "@/components/gov-graphics";
import "./government-in-office.css";
import "./government-endings.css";

const BASIS = { law: "set by law", agreement: "coalition agreement", reported: "press reports", calculated: "our calculation" } as const;
const FACTS: Record<string, string> = { "{dissolved}": longDate(dissolvedOn), "{election}": longDate(budgetElection), "{regular}": longDate(REGULAR_ELECTION) };
const fillFacts = (s: string, extra: Record<string, string> = {}) => Object.entries({ ...FACTS, ...extra }).reduce((t, [k, v]) => t.replaceAll(k, v), s);

function Srcs({ list }: { list: GovSource[] }) {
  return <p className="fig-src">{list.map((s, i) => <span key={s.url}>{i > 0 && "; "}<a href={s.url}>{s.name}</a>{s.date && <>, {mediumDate(s.date)}</>}</span>)}</p>;
}

/** The chart's frame: the swearing-in month to the month after a budget-failure election. */
const FROM = Date.parse("2027-01-01"), TO = Date.parse("2027-08-15");
const at = (iso: string) => ((Date.parse(iso) - FROM) / (TO - FROM)) * 100;
const MONTHS = ["2027-01-01", "2027-02-01", "2027-03-01", "2027-04-01", "2027-05-01", "2027-06-01", "2027-07-01", "2027-08-01"];

/** Four clocks on one calendar. Numbers on the chart key the list below it, which carries every word. */
function Clocks({ today }: { today: string }) {
  const lanes = endings.lanes.map((l) => ({ ...l, steps: l.steps.map(placedStep) }));
  const numbered = lanes.flatMap((l) => l.steps.map((s) => ({ ...s, lane: l.id, title: l.title }))).sort((a, b) => a.date.localeCompare(b.date));
  const num = (lane: string, date: string) => numbered.findIndex((s) => s.lane === lane && s.date === date) + 1;
  return (
    <figure className="ge-clocks" data-testid="clocks">
      <div className="ge-chart" aria-hidden="true">
        <div className="ge-months">{MONTHS.map((m) => <span key={m} style={{ insetInlineStart: `${at(m)}%` }}>{shortDate(m).split(" ")[0]}</span>)}</div>
        <div className="ge-plot">
          {MONTHS.map((m) => <i key={m} className="ge-grid" style={{ insetInlineStart: `${at(m)}%` }} />)}
          {today >= "2027-01-01" && today <= "2027-08-15" && <i className="ge-today" style={{ insetInlineStart: `${at(today)}%` }} />}
          <i className="ge-end" style={{ insetInlineStart: `${at(budgetDeadline)}%` }} />
          <i className="ge-after" style={{ insetInlineStart: `${at(budgetDeadline)}%`, inlineSize: `${at(budgetElection) - at(budgetDeadline)}%` }} />
          {lanes.map((l) => (
            <div className="ge-lane" key={l.id}>
              <span className="ge-lt">{l.title}</span>
              {l.steps.map((s) => <b key={s.date} className={s.basis} style={{ insetInlineStart: `${at(s.date)}%` }}>{num(l.id, s.date)}</b>)}
            </div>
          ))}
        </div>
      </div>
      <ol className="ge-keys">
        {numbered.map((s, i) => <li key={s.lane + s.date}><b className={`ge-num ${s.basis}`}>{i + 1}</b><time dateTime={s.date}>{s.approx && "About "}{mediumDate(s.date)}</time><span>{s.title}: {s.short}. <em>{BASIS[s.basis][0].toUpperCase() + BASIS[s.basis].slice(1)}</em></span></li>)}
      </ol>
      <figcaption>The heavy line is the budget deadline, {mediumDate(budgetDeadline)}. If it is missed, the shaded stretch is the election campaign, ending on {longDate(budgetElection)}. {endings.lanesNote}</figcaption>
      <Srcs list={endings.lanesSources} />
    </figure>
  );
}

/** /government/how-it-could-end (English): the votes, the routes, the calendar and what would steady the government. */
export default function GovernmentEndings({ now }: { now: number }) {
  return (
    <div className="wrap article-page gov">
      <PageHead title={endings.title} standfirst={endings.standfirst} />
      <div className="gio ge" data-testid="government-endings">
        <EndPath />
        <VoteTest />
        <PartnerLeaves />

        <section aria-labelledby="ge-routes">
          <h2 id="ge-routes">Six ways it could go, and what follows</h2>
          <ol className="ge-routes">
            {endings.routes.map((r) => fullRoute(r)).map((r) => (
              <li key={r.id}>
                <div><h3>{r.title}</h3><p className="gio-need">{r.need}</p><p>{r.text}</p></div>
                <div className="ge-then"><p className="ge-happens">{r.happens}</p><p>{fillFacts(r.after)}</p></div>
                <Srcs list={r.sources} />
              </li>
            ))}
          </ol>
          <p className="gio-lead ge-lead">In every case the outgoing government keeps running the country until a new one is formed.</p>
        </section>

        <section aria-labelledby="ge-spring">
          <h2 id="ge-spring">Why the spring is the test</h2>
          <p className="gio-lead">The coalition agreement bars the final budget votes until the Basic Law on service passes. A fight over the draft can therefore run out the budget clock.</p>
          <Clocks today={israelDate(now)} />
          <details><summary>Why some reports say May 4 or May 8</summary><p>{endings.deadline.text}</p><Srcs list={endings.deadline.sources} /></details>
        </section>

        <section aria-labelledby="ge-arab">
          <h2 id="ge-arab">The votes from outside</h2>
          <p>{endings.arabLists.text}</p>
          <Srcs list={endings.arabLists.sources} />
        </section>

        <section aria-labelledby="ge-steady">
          <h2 id="ge-steady">What would steady it</h2>
          <ul className="gio-exits">
            {endings.steadier.map((s) => <li key={s.title}><h3>{s.title}</h3><p>{fillFacts(s.text, s.add ? { "{total}": String(coalitionWith(s.add)) } : {})}</p><Srcs list={s.sources} /></li>)}
          </ul>
        </section>
        <p className="ge-next"><Link href="/government">The government in office</Link> <Link href="/coalition-builder">Try other coalitions in the Coalition Builder</Link></p>
        <p className="gio-checked">Checked {mediumDate(endings.checked)}, on the factions as of {mediumDate(g.checked)}. This page gives no odds.</p>
      </div>
    </div>
  );
}
