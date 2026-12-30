import Link from "next/link";
import type { ReactNode } from "react";
import { KeyDates, SeatsByRole, TensionMap } from "@/components/gov-graphics";
import { factionName } from "@/components/gov-graphics/names";
import { factionsByRole, paint } from "@/components/gov-graphics/paint";
import Src from "@/components/gov-graphics/Src";
import WhatChanged from "@/components/WhatChanged";
import opposition from "@/data/opposition.json";
import { MAJORITY } from "@/lib/coalition";
import { longDate } from "@/lib/format";
import { houseState, keyDates } from "@/lib/gov-graphics";
import { governmentInOffice as g, stepState } from "@/lib/government-in-office";
import { governmentLink } from "@/lib/government-links";
import { locale, type Lang } from "@/lib/i18n";
import chrome from "@/lib/i18n/chrome";
import { GOVERNMENT_HOME } from "@/lib/i18n/government-home";
import { GOV_GRAPHICS } from "@/lib/i18n/gov-graphics";
import { personName, STANDING } from "@/lib/i18n/standing-home";
import { currentElection } from "@/lib/political-record/elections";
import { nextElectionDue } from "@/lib/standing-home";
import "./government-home.css";

const TOTAL = g.factions.reduce((a, f) => a + f.seats, 0);
/** Netanyahu's bloc: the one camp outside the government that is trying to bring it down (data/opposition.json). */
const BLOC = opposition.camps.find((c) => c.id === "netanyahu")!.factions.map((id) => g.factions.find((f) => f.id === id)!).filter(Boolean);
const pct = (seats: number, of: number) => `${(seats / of) * 100}%`;
const exit = (id: string) => g.exits.find((e) => e.id === id)?.sources ?? [];

/** A link to a page behind an answer, marked where that page is in English only. */
function To({ path, lang, children }: { path: string; lang: Lang; children: ReactNode }) {
  const { href, english } = governmentLink(path, lang);
  return <li><Link href={href} hrefLang={english ? "en" : undefined}>{children}</Link>{english && <small> {chrome[lang].inEnglish}</small>}</li>;
}
const Head = ({ id, q, children }: { id: string; q: string; children?: ReactNode }) => <div className="gh-head"><h2 id={id}>{q}</h2>{children && <p className="gh-answer">{children}</p>}</div>;

/**
 * The home page while the hand-checked government is in office: the way in to understanding it. Five questions, each
 * with a one-sentence answer, one graphic and links to the pages behind it (Daniel, 2026-12-30). Everything is read
 * from data/government-in-office.json; the words are in lib/i18n/government-home.ts. No odds, and no order of likelihood.
 */
export default function GovernmentHome({ lang, today, news }: { lang: Lang; /** YYYY-MM-DD in Israel. */ today: string; news?: ReactNode }) {
  const t = GOVERNMENT_HOME[lang], s = STANDING[lang], n = (x: number) => x.toLocaleString(locale(lang)), name = (id: string) => factionName(id, lang);
  const list = (ids: string[]) => new Intl.ListFormat(locale(lang), { type: "conjunction" }).format(ids.map(name));
  const pm = personName(g.pm, lang), house = houseState(), h = GOV_GRAPHICS[lang].house;
  const support = factionsByRole("support"), backers = [...factionsByRole("coalition"), ...support], votes = house.coalition + house.support;
  // The claim that every party is needed is made only while it is true.
  const allNeeded = votes >= MAJORITY && backers.every((f) => votes - f.seats < MAJORITY);
  const raam = support.find((f) => f.id === "raam"), jl = g.factions.find((f) => f.id === "jl" && f.role === "abstained");
  const bloc = BLOC.reduce((a, f) => a + f.seats, 0), short = MAJORITY - bloc;
  const budget = g.dates.find((d) => d.id === "budget"), budgetAhead = budget && stepState(budget, today) === "ahead" ? longDate(budget.date, lang) : null;
  // The next four dates, the budget's last day, and the two that have just passed.
  const all = keyDates(), ahead = all.filter((d) => d.status === "ahead" && d.date >= today), past = all.filter((d) => !ahead.includes(d));
  const shown = [...new Set([...past.slice(-2), ...ahead.slice(0, 4), ...ahead.filter((d) => d.id === "budget")].map((d) => d.id))];
  return (
    <div className="gov-home" data-testid="government-home">
      <section className="gh-who" aria-labelledby="gh-who" data-testid="gh-who">
        <h1 id="gh-who">{t.title(pm, n(house.coalition), n(TOTAL))}</h1>
        <p className="gh-answer">{house.state === "withSupport" ? h.withSupport(n(house.coalition), n(house.support), list(support.map((f) => f.id)), n(MAJORITY)) : h[house.state](n(house.coalition), n(MAJORITY))}{lang === "zh" ? "。" : "."}</p>
        <SeatsByRole lang={lang} heading={false} />
        <div className="gh-foot">
          <p>{t.sworn(longDate(g.sworn, lang), longDate(g.checked, lang))}</p>
          <ul className="gh-links"><To lang={lang} path="/government#gio-who">{t.links.who}</To><To lang={lang} path="/opposition">{t.links.opposition}</To></ul>
        </div>
        <WhatChanged lang={lang} page="home" today={today} />
      </section>

      <section className="gh-part" aria-labelledby="gh-holds" data-testid="gh-holds">
        <Head id="gh-holds" q={t.holds.q}>{allNeeded && t.holds.answer(n(votes), list(support.map((f) => f.id)), n(MAJORITY))}</Head>
        {allNeeded && (
          <figure className="gg gh-loss" data-testid="gh-loss">
            <figcaption>{t.holds.chart}</figcaption>
            <ul>
              {[...backers].sort((a, b) => b.seats - a.seats).map((f) => (
                <li key={f.id}>
                  <span className="gh-lab">{t.holds.without(name(f.id))}</span>
                  <span className="gh-track" aria-hidden="true">
                    <span className="gh-left" style={{ inlineSize: pct(votes - f.seats, votes) }} />
                    <span className="gh-gone pstroke" style={{ ...paint(f), inlineSize: pct(f.seats, votes) }} />
                    <i style={{ insetInlineStart: pct(MAJORITY, votes) }} />
                  </span>
                  <b>{n(votes - f.seats)}</b>
                </li>
              ))}
            </ul>
            <p className="fig-note">{t.holds.note(n(votes), n(MAJORITY))}</p>
          </figure>
        )}
        <div className="gh-text">
          <dl className="gh-reasons">
            <div><dt>{t.holds.dealsH}</dt><dd>{t.holds.deals(name("utj"))}</dd></div>
            {raam && <div><dt>{t.holds.supportH(name("raam"))}</dt><dd>{t.holds.support(name("raam"))}</dd></div>}
            {jl && <div><dt>{t.holds.abstainH(name("jl"))}</dt><dd>{t.holds.abstain(n(jl.seats), n(g.vote.for), n(g.vote.against + jl.seats))}</dd></div>}
          </dl>
          <ul className="gh-links"><To lang={lang} path="/government/agreements">{t.links.agreements}</To></ul>
          <Src lang={lang} list={[g.vote.source, ...g.tensions.filter((x) => x.id === "draft" || x.id === "raam").map((x) => x.sources[0])]} />
        </div>
      </section>

      <section className="gh-part gh-wide" aria-labelledby="gh-strains" data-testid="gh-strains">
        <Head id="gh-strains" q={t.strains.q}>{t.strains.answer(name("utj"))}</Head>
        <TensionMap lang={lang} heading={false} />
        <ul className="gh-links"><To lang={lang} path="/government#gio-tensions">{t.links.disputes}</To></ul>
      </section>

      <section className="gh-part" aria-labelledby="gh-next" data-testid="gh-next">
        <Head id="gh-next" q={t.next.q}>{budgetAhead ? t.next.answer(budgetAhead) : t.next.plain}</Head>
        <KeyDates lang={lang} today={today} ids={shown} heading={false} />
        <div className="gh-text">
          <ul className="gh-links"><To lang={lang} path="/government#gio-dates">{t.links.dates}</To><To lang={lang} path="/timeline">{t.links.timeline}</To></ul>
          {news && <div className="gh-news">{news}</div>}
        </div>
      </section>

      <section className="gh-part" aria-labelledby="gh-ends" data-testid="gh-ends">
        <Head id="gh-ends" q={t.ends.q}>{t.ends.answer(n(MAJORITY), n(bloc))}{budgetAhead && ` ${t.ends.noVote}`}</Head>
        <div className="gh-routes">
          {short > 0 && (
            <figure className="gg gh-meter" data-testid="gh-meter">
              <div className="gh-meter-ends"><span>{t.ends.bloc} <b>{n(bloc)}</b></span><span>{t.ends.short(n(short))}</span></div>
              <div className="gh-bar" role="img" aria-label={`${BLOC.map((f) => `${name(f.id)} ${n(f.seats)}`).join(", ")}. ${t.ends.short(n(short))}. ${t.ends.needed(n(MAJORITY))}.`}>
                {BLOC.map((f) => <span key={f.id} className="gh-have" style={{ ...paint(f), inlineSize: pct(f.seats, MAJORITY) }} title={`${name(f.id)}, ${n(f.seats)}`}>{f.seats > 1 && n(f.seats)}</span>)}
                <span className="gh-miss" style={{ inlineSize: pct(short, MAJORITY) }} />
              </div>
              <ul className="gh-key">{BLOC.map((f) => <li key={f.id}><i style={paint(f)} aria-hidden="true" />{name(f.id)} <b>{n(f.seats)}</b></li>)}</ul>
            </figure>
          )}
          <dl className="gh-reasons gh-ways">
            {budgetAhead && <div><dt>{t.ends.budgetH}</dt><dd>{t.ends.budget(budgetAhead)}</dd></div>}
            <div><dt>{t.ends.voteH}</dt><dd>{t.ends.vote(n(MAJORITY))}</dd></div>
            <div><dt>{t.ends.pmH}</dt><dd>{t.ends.pm}</dd></div>
            <div><dt>{t.ends.partnerH}</dt><dd>{t.ends.partner}</dd></div>
            <div><dt>{t.ends.noneH}</dt><dd>{t.ends.none(longDate(nextElectionDue(currentElection().electionDay), lang))}</dd></div>
          </dl>
        </div>
        <div className="gh-text">
          <ul className="gh-links"><To lang={lang} path="/government/how-it-could-end">{t.links.ends}</To><To lang={lang} path="/coalition-builder">{t.links.builder}</To></ul>
          <Src lang={lang} list={[...exit("budget"), ...exit("dissolve"), ...exit("replace"), ...exit("partner")]} />
        </div>
      </section>

      <nav className="gh-more" aria-labelledby="gh-more" data-testid="gh-more">
        <h2 id="gh-more">{s.linksH}</h2>
        <ul className="gh-links">
          <To lang={lang} path="/results/voters">{t.links.voters}</To><To lang={lang} path="/results">{s.results}</To><To lang={lang} path="/parliament">{t.links.votes}</To>
          <To lang={lang} path="/parties">{s.parties}</To><To lang={lang} path="/vote-map">{s.voteMap}</To><To lang={lang} path="/how-it-works">{s.how}</To><To lang={lang} path="/glossary">{s.glossary}</To>
        </ul>
      </nav>
    </div>
  );
}
