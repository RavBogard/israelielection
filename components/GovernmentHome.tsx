import Link from "next/link";
import type { ReactNode } from "react";
import DeadlineBoard from "@/components/government/DeadlineBoard";
import { factionName } from "@/components/gov-graphics/names";
import { factionsByRole, paint } from "@/components/gov-graphics/paint";
import Src from "@/components/gov-graphics/Src";
import EmailSignup from "@/components/weekly/EmailSignup";
import { weeklies } from "@/lib/weekly";
import WhatChanged from "@/components/WhatChanged";
import opposition from "@/data/opposition.json";
import { MAJORITY } from "@/lib/coalition";
import { longDate } from "@/lib/format";
import { hallData } from "@/lib/hall/build";
import { hallLangs } from "@/lib/hall/langs";
import { findMoment, momentWords } from "@/lib/hall/moments";
import type { HallWords } from "@/lib/hall/words";
import { houseState, partnerLoss, rebels } from "@/lib/gov-graphics";
import { governmentInOffice as g, ROLES, seatsOf, stepState } from "@/lib/government-in-office";
import { governmentLink } from "@/lib/government-links";
import { editionPath, locale, type Lang } from "@/lib/i18n";
import chrome from "@/lib/i18n/chrome";
import { CHAMBER } from "@/lib/i18n/chamber";
import { GOVERNMENT_HOME } from "@/lib/i18n/government-home";
import { GOV_GRAPHICS } from "@/lib/i18n/gov-graphics";
import HOME from "@/lib/i18n/home";
import { pageText } from "@/lib/i18n/page-text";
import { personName, STANDING } from "@/lib/i18n/standing-home";
import { PATH as MAY_9 } from "@/lib/may-9";
import { withoutPartner } from "@/lib/sitting-house";
import GovernmentChamber, { type HallParty } from "./GovernmentChamber";
import LivingHall from "./hall/LivingHall";
import { DatesGlyph, EndsGlyph, LeavesGlyph, MayGlyph, PartiesGlyph, SlipsGlyph, StrainsGlyph } from "./GovernmentHomeGlyphs";
import { VoteMapGlyph } from "./HomeGlyphs";
import "./government-home.css";

const TOTAL = g.factions.reduce((a, f) => a + f.seats, 0);
/** Netanyahu's bloc: the one camp outside the government that is trying to bring it down (data/opposition.json). */
const BLOC = opposition.camps.find((c) => c.id === "netanyahu")!.factions.map((id) => g.factions.find((f) => f.id === id)!).filter(Boolean);

/** The hall's words that arrive in the page itself; the rest come with its record. */
const FRAME = ["floor", "time", "past", "today", "maybe", "hint", "pick", "why", "whyLong", "close", "details", "about", "failed", "again", "send"] as const;

/** A link to a page behind an answer, marked where that page is in English only. */
function To({ path, lang, children }: { path: string; lang: Lang; children: ReactNode }) {
  const { href, english } = governmentLink(path, lang);
  return <li><Link href={href} hrefLang={english ? "en" : undefined}>{children}</Link>{english && <small> {chrome[lang].inEnglish}</small>}</li>;
}
/** A picture that opens a page: a question with its one-sentence answer, or a tool's name alone. */
function Tile({ id, path, lang, picture, title, children }: { id?: string; path: string; lang: Lang; picture: ReactNode; title: string; children?: ReactNode }) {
  const { href, english } = governmentLink(path, lang), T = children ? "h2" : "span";
  return <li id={id} data-testid={id}><Link href={href} hrefLang={english ? "en" : undefined}>{picture}<T className="t">{title}</T>{children && <span className="p">{children}</span>}{english && <small> {chrome[lang].inEnglish}</small>}</Link></li>;
}

/**
 * The home page while the hand-checked government is in office. It asks "Will this government last?" over the living hall
 * of 120 seats (hall/LivingHall.tsx; Daniel, 2026-12-31), or, in an edition whose hall is not translated yet, over the
 * plain one, which fills until the government crosses 61. Then it gives the dates that could end it, what changed, and four questions as pictures that open the pages
 * holding the full graphics. Everything is read from data/government-in-office.json; the words are in
 * lib/i18n/government-home.ts. No odds, and no order of likelihood.
 */
export default function GovernmentHome({ lang, today, news, moment }: { lang: Lang; /** YYYY-MM-DD in Israel. */ today: string; news?: ReactNode; /** Opens the 120 seats on this moment instead of today. */ moment?: string }) {
  const t = GOVERNMENT_HOME[lang], s = STANDING[lang], gg = GOV_GRAPHICS[lang], tools = HOME[lang].tools, n = (x: number) => x.toLocaleString(locale(lang)), name = (id: string) => factionName(id, lang);
  const list = (ids: string[]) => new Intl.ListFormat(locale(lang), { type: "conjunction" }).format(ids.map(name)), stop = lang === "zh" ? "。" : ". ";
  const pm = personName(g.pm, lang), house = houseState(), loss = partnerLoss();
  const support = factionsByRole("support"), votes = house.coalition + house.support;
  // The claim that every party is needed is made only while it is true.
  const allNeeded = votes >= MAJORITY && support.length > 0 && loss.rows.every((r) => r.short > 0);
  const bloc = BLOC.reduce((a, f) => a + f.seats, 0);
  const budget = g.dates.find((d) => d.id === "budget"), budgetAhead = budget && stepState(budget, today) === "ahead" ? longDate(budget.date, lang) : null;
  const holds = t.holds.answer(n(votes), list(support.map((f) => f.id)), n(MAJORITY));
  const hall: HallParty[] = ROLES.flatMap((role) => factionsByRole(role).map((f) => {
    const row = loss.rows.find((r) => r.id === f.id), short = row && (row.short ? gg.leaves.short(row.short, n(row.short)) : gg.leaves.enough);
    return { id: f.id, name: name(f.id), seats: f.seats, role, style: paint(f), title: `${name(f.id)}, ${gg.roles[role]}: ${n(f.seats)}`,
      without: row && { left: n(row.left), short: short!, line: `${gg.leaves.without(name(f.id))}: ${n(row.left)} (${short})`, href: editionPath(withoutPartner(f.id), lang)! } };
  }));
  let living: { first: { when: string; title: string; text: string; era: "past" | "now" | "maybe" }; words: Pick<HallWords, (typeof FRAME)[number]> } | null = null;
  if (hallLangs.includes(lang)) {
    const data = hallData(lang, today), { stops, words } = data, at = (moment && findMoment(data, moment)) || { stop: stops.find((x) => x.id === "now")!, issue: null, signed: false, branch: 0 };
    living = { first: { ...momentWords(data, at), era: at.stop.era }, words: Object.fromEntries(FRAME.map((k) => [k, words[k]])) as Pick<HallWords, (typeof FRAME)[number]> };
  }
  const side = (
    <>
      <ul className="gh-roles">{ROLES.filter((r) => seatsOf(r) > 0).map((r) => <li key={r} className={`gh-r-${r}`}><i aria-hidden="true" /><b>{n(seatsOf(r))}</b> <span>{gg.roles[r]}</span></li>)}</ul>
      <ul className="gh-links"><To lang={lang} path="/government#gio-who">{t.links.who}</To><To lang={lang} path="/opposition">{t.links.opposition}</To></ul>
      <Src lang={lang} list={[g.vote.source]} />
    </>
  );
  return (
    <div className={living ? "gov-home gh-living" : "gov-home"} data-testid="government-home">
      {living ? (
        <section id="gh-who" aria-labelledby="hall-title" data-testid="gh-who">
          <LivingHall lang={lang} first={living.first} words={living.words}>{side}</LivingHall>
        </section>
      ) : (
        <section className="gh-hero wrap" id="gh-who" aria-labelledby="gh-lasts" data-testid="gh-who">
          <div className="gh-intro">
            <h1 id="gh-lasts">{t.lasts.q}</h1>
            <p className="gh-answer">{t.title(pm, n(house.coalition), n(TOTAL))}{stop}{allNeeded && holds}</p>
          </div>
          <div className="gh-hall">
            <GovernmentChamber parties={hall} coalition={house.coalition} support={house.support}
              t={{ aria: ROLES.map((r) => `${gg.roles[r]}: ${n(seatsOf(r))}`).join("; "), votes: n(votes), majority: votes >= MAJORITY ? gg.leaves.enough : gg.leaves.short(MAJORITY - votes, n(MAJORITY - votes)), coalition: gg.roles.coalition, support: gg.roles.support, line: CHAMBER[lang].centre(n(MAJORITY)), prompt: gg.leaves.title, note: gg.leaves.note(n(rebels)), tryIt: gg.leaves.try }} />
          </div>
          <div className="gh-side">
            {side}
          </div>
        </section>
      )}
      <div className="wrap">

      {/* One line, and only when there is an edition to open. Editions are in English. */}
      {lang === "en" && weeklies[0]?.seats && <p className="gh-week"><Link href={`/news/${weeklies[0].date}`}><span>This week in 120 seats</span> {weeklies[0].title}</Link></p>}

      <section className="gh-dates" aria-labelledby="gh-dates" data-testid="gh-lasts">
        <h2 id="gh-dates">{pageText(lang)("The dates that could end it")}</h2>
        <DeadlineBoard lang={lang} today={today} sources={false} compact />
        <ul className="gh-links"><To lang={lang} path="/government/how-it-could-end">{t.lasts.link}</To><To lang={lang} path="/this-week">{pageText(lang)("This week in the Knesset")}</To></ul>
      </section>

      <ul className="gh-tiles gh-questions">
        <Tile id="gh-holds" lang={lang} path="/government/agreements" picture={<LeavesGlyph />} title={t.holds.q}>{t.holds.deals(name("utj"))}</Tile>
        <Tile id="gh-strains" lang={lang} path="/government#gio-tensions" picture={<StrainsGlyph />} title={t.strains.q}>{t.strains.answer(name("utj"))}</Tile>
        <Tile id="gh-next" lang={lang} path="/government#gio-dates" picture={<DatesGlyph today={today} />} title={t.next.q}>{budgetAhead ? t.next.answer(budgetAhead) : t.next.plain}</Tile>
        <Tile id="gh-ends" lang={lang} path="/government/how-it-could-end" picture={<EndsGlyph bloc={BLOC} />} title={t.ends.q}>{t.ends.answer(n(MAJORITY), n(bloc))}{budgetAhead && ` ${t.ends.noVote}`}</Tile>
      </ul>

      <WhatChanged lang={lang} today={today} />

      <section className="gh-tools" aria-labelledby="gh-tools">
        <h2 id="gh-tools">{tools.heading}</h2>
        <ul className="gh-tiles">
          {budgetAhead && <Tile lang={lang} path={MAY_9} picture={<MayGlyph />} title={pageText(lang)("Get to May 9")} />}
          <Tile lang={lang} path="/coalition-builder" picture={<SlipsGlyph />} title={tools.builder} />
          <Tile lang={lang} path="/parties" picture={<PartiesGlyph />} title={s.parties} />
          <Tile lang={lang} path="/vote-map" picture={<VoteMapGlyph />} title={s.voteMap} />
        </ul>
      </section>

      {news && <div className="gh-news">{news}</div>}
      <EmailSignup lang={lang} />
      <p className="gh-checked">{t.sworn(longDate(g.sworn, lang), longDate(g.checked, lang))}</p>
      </div>
    </div>
  );
}
