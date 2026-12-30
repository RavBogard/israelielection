import Link from "next/link";
import type { ReactNode } from "react";
import { chamberLayout, seatGroups, shadeOf } from "@/lib/chamber";
import { CHAMBER } from "@/lib/i18n/chamber";
import { FACTION_NAMES, PERSON_NAMES, STANDING } from "@/lib/i18n/standing-home";
import { editionPath, locale, type Lang } from "@/lib/i18n";
import { listName } from "@/components/results/names";
import chrome from "@/lib/i18n/chrome";
import { parties } from "@/lib/data";
import { longDate } from "@/lib/format";
import { currentElection } from "@/lib/political-record/elections";
import { KNESSET_LAW_URL, nextElectionDue, type StandingGovernment, type StandingList } from "@/lib/standing-home";
import "./standing-home.css";

const MAJORITY = 61, TOTAL = 120;
const LAYOUT = chamberLayout(TOTAL);
/** A list's step on its bloc's ramp, as in the chamber hero (components/ChamberHero.tsx). */
const tone = (bloc: string, shade: number) => (shade >= 100 ? `var(--b-${bloc})` : `color-mix(in srgb, var(--b-${bloc}) ${shade}%, var(--sh-mix))`);
/** The overlays translate a list by its name in the party data, which can be shorter than a record's name for it. */
const partyNames = new Map(parties.map((p) => [p.id, p.name]));
/** Left to right across the hall, so outside support sits between the coalition and everyone else. */
const SIDES = ["opposition", "abstained", "support", "coalition"] as const;

/**
 * The home page once a government is sworn in (Daniel, 2026-10-28): a standing reference for the next Israeli
 * election. The sworn-in government leads in the 120-seat hall, coalition lists in full colour on the right, outside
 * support in a tint beside it and everyone else in outline on the left; beside it the prime minister, the coalition,
 * the swearing-in and the date the next election falls due. The record behind it is chosen in lib/standing-home.ts.
 */
export default function StandingHome({ government, lang, news }: { government: StandingGovernment; lang: Lang; news?: ReactNode }) {
  const t = STANDING[lang], c = CHAMBER[lang], loc = locale(lang), n = (x: number) => x.toLocaleString(loc);
  const href = (path: string) => editionPath(path, lang) ?? path;
  const lists = government.lists, sides = SIDES.map((role) => lists.filter((l) => l.role === role));
  const placed = seatGroups(LAYOUT, lists, sides);
  const shadeOfList = (id: string) => { const l = lists.find((x) => x.id === id)!; const mine = lists.filter((x) => x.bloc === l.bloc).sort((a, b) => b.seats - a.seats || a.id.localeCompare(b.id)); return shadeOf(mine.findIndex((x) => x.id === id), mine.length); };
  const label = (l: StandingList) => FACTION_NAMES[l.id]?.[lang] ?? listName({ id: l.id, name: lang === "en" ? l.name : partyNames.get(l.id) ?? l.name }, lang).text;
  const labels = new Map(lists.map((l) => [l.id, label(l)]));
  const total = (ls: StandingList[]) => ls.reduce((a, l) => a + l.seats, 0);
  const [opposition, abstained, support, inGov] = sides;
  const coalition = [...inGov].sort((a, b) => b.seats - a.seats || a.id.localeCompare(b.id)), coalitionSeats = total(coalition);
  const names = (ls: StandingList[]) => new Intl.ListFormat(loc, { type: "conjunction" }).format(ls.map(label));
  const summary = coalition.map((l) => `${label(l)} ${n(l.seats)}`).join(", ");
  const due = nextElectionDue(currentElection().electionDay);
  const { source, budget, checked } = government;
  const law = lang === "he" ? KNESSET_LAW_URL.he : KNESSET_LAW_URL.en;
  const links: [string, string][] = [
    [`/elections/${currentElection().id}`, t.edition],
    ["/results", t.results],
    ["/parliament", t.parliament],
    ["/government", t.government],
    ["/parties", t.parties],
    ["/how-it-works", t.how],
    ["/timeline", t.timeline],
    ["/glossary", t.glossary],
    ["/vote-map", t.voteMap],
  ];
  return (
    <>
      <section className="standing-home" aria-labelledby="standing-h" data-testid="standing-home">
        <figure className="sh-chart" data-testid="standing-chamber">
          <svg viewBox="0 -30 620 370" role="img" aria-label={t.aria(n(coalitionSeats), n(TOTAL), summary)}>
            {placed.map((s, i) => (
              <circle key={i} cx={s.x.toFixed(1)} cy={s.y.toFixed(1)} r={s.r.toFixed(1)} data-list={s.party} data-side={SIDES[s.group]}
                className={`sh-seat ${SIDES[s.group] === "coalition" ? "sh-gov" : SIDES[s.group] === "support" ? "sh-support" : "sh-opp"}`} style={SIDES[s.group] === "coalition" ? { fill: tone(s.bloc, s.shade) } : { stroke: tone(s.bloc, s.shade), color: tone(s.bloc, s.shade) }}>
                <title>{labels.get(s.party)}</title>
              </circle>
            ))}
            <line x1="310" x2="310" y1="-8" y2="220" className="sh-mid" />
            <text x="310" y="-14" textAnchor="middle" className="sh-mid-label">{c.centre(n(MAJORITY))}</text>
            <text x="310" y="284" textAnchor="middle" className="sh-total">{n(coalitionSeats)}</text>
            <text x="310" y="308" textAnchor="middle" className="sh-total-sub">{t.centreSub(n(TOTAL))}</text>
          </svg>
          <figcaption>{checked ? t.noteChecked(support.length ? names(support) : null, longDate(checked, lang)) : t.note}</figcaption>
        </figure>
        <div className="sh-side">
          <h1 id="standing-h">{t.heading}</h1>
          <dl className="sh-facts" data-testid="standing-facts">
            <dt>{t.pm}</dt>
            <dd className="sh-pm"><bdi>{PERSON_NAMES[government.person]?.[lang] ?? government.person}</bdi></dd>
            <dt>{t.coalition}</dt>
            <dd>{t.seatsOf(n(coalitionSeats), n(TOTAL))}</dd>
            <dt>{t.sworn}</dt>
            <dd><time dateTime={government.sworn}>{longDate(government.sworn, lang)}</time>{source && <> <a href={source.url} hrefLang={source.name && lang !== "en" ? "en" : undefined}>{source.name ?? t.source}</a></>}</dd>
            {support.length > 0 && <><dt>{t.support}</dt><dd>{t.withSeats(names(support), n(total(support)))}</dd></>}
            {abstained.length > 0 && <><dt>{t.abstained}</dt><dd>{t.withSeats(names(abstained), n(total(abstained)))}</dd></>}
            <dt>{t.opposition}</dt>
            <dd>{t.seats(n(total(opposition)))}</dd>
          </dl>
          <ul className="sh-lists" aria-label={t.listsLabel} data-testid="standing-coalition">
            {coalition.map((l) => (
              <li key={l.id} data-list={l.id}>
                <span className="sh-dot" style={{ background: tone(l.bloc, shadeOfList(l.id)) }} aria-hidden="true" />
                {l.profiled ? <a href={href(`/parties/${l.id}`)}>{label(l)}</a> : <span>{label(l)}</span>}
                <b>{n(l.seats)}</b>
              </li>
            ))}
          </ul>
          {checked && <p className="sh-more"><Link href={lang === "en" ? "/government" : "/government?original=en"} hrefLang={lang === "en" ? undefined : "en"}>{t.more}</Link>{lang !== "en" && <> {chrome[lang].inEnglish}</>}</p>}
          <section className="sh-next" aria-labelledby="standing-next-h" data-testid="standing-next">
            <h2 id="standing-next-h">{t.nextH}</h2>
            <p className="sh-due"><time dateTime={due}>{t.nextDue(longDate(due, lang))}</time></p>
            <p className="sh-note">{t.nextNote} <a href={law} hrefLang={lang === "he" || lang === "en" ? undefined : "en"}>{t.lawLink}</a></p>
            {budget && <p className="sh-note sh-budget">{t.budget(longDate(budget.date, lang))} <a href={budget.source.url} hrefLang={lang === "en" ? undefined : "en"}>{budget.source.name}</a></p>}
          </section>
        </div>
      </section>
      {news && <div className="sh-news">{news}</div>}
      <nav className="sh-links" aria-labelledby="standing-links-h" data-testid="standing-links">
        <h2 id="standing-links-h">{t.linksH}</h2>
        <ul>{links.map(([path, label]) => <li key={path}><Link href={href(path)}>{label}</Link></li>)}</ul>
      </nav>
    </>
  );
}
