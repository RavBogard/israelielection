import Link from "next/link";
import { localFigure } from "@/lib/i18n/figures";
import PageHead from "@/components/PageHead";
import SeatBar, { type SeatBarSegment } from "@/components/SeatBar";
import { MAJORITY } from "@/lib/coalition";
import { SourceItems } from "@/components/SourceList";
import { mediumDate, shortDate } from "@/lib/format";
import { finalResult } from "@/lib/final-result";
import { governmentInOffice, seatsOf } from "@/lib/government-in-office";
import { editionPath, locale, type Lang } from "@/lib/i18n";
import { pageText } from "@/lib/i18n/page-text";
import type { PageText } from "@/lib/i18n/page-text-client";
import { beforeSplit, coalitionIn, LISTS, nextPolls, nextPollsData, rolesIn, widestGap, type Group, type NextPoll, type NextSource } from "@/lib/next-polls";
import { pollWords } from "@/lib/next-polls-text";
import "./polls-now.css";

export const POLLS_NOW_META = {
  title: "If Israel voted today: polls since the 2026 election",
  description: "Every seat poll published since Israel's October 27, 2026 election, beside the real result and the seats each party holds now.",
};

/** The table shows the newest polls; every poll is listed in full under it. */
const COLUMNS = 4;
const GROUPS: { id: Group; label: string }[] = [
  { id: "coalition", label: "In the coalition" }, { id: "support", label: "Outside support" }, { id: "abstained", label: "Abstained on the government" },
  { id: "opposition", label: "Opposition" }, { id: "bennett", label: "Opposition, outside Netanyahu's bloc" }, { id: "outside", label: "Not in the Knesset" },
];
type Parts = ReturnType<typeof rolesIn>;
const PARTS: { key: keyof Parts; label: string }[] = [
  { key: "coalition", label: "Coalition parties" }, { key: "support", label: "Ra'am" }, { key: "abstained", label: "Joint List" },
  { key: "joint", label: "B'Yachad before it split" }, { key: "bennett", label: "Bennett" }, { key: "outside", label: "Lists not in the Knesset" },
  { key: "opposition", label: "Likud, Otzma Yehudit, Religious Zionism, Zehut and Shas" }, { key: "spare", label: "Given to no list" },
];
const FILL: Record<keyof Parts, string | undefined> = { coalition: "var(--ink)", support: "var(--ink-3)", abstained: "var(--line-2)", bennett: "var(--cell)", outside: "var(--cell)", opposition: "var(--sheet)", joint: "", spare: "" };

const holds = (id: string) => governmentInOffice.factions.find((f) => f.id === id)!.seats;
const today: Parts = { coalition: seatsOf("coalition"), support: seatsOf("support"), abstained: seatsOf("abstained"), joint: 0, bennett: holds("bennett"), opposition: seatsOf("opposition") - holds("bennett"), outside: 0, spare: 0 };

function Row({ name, when, parts, t }: { name: string; when: string; parts: Parts; t: PageText }) {
  const shown = PARTS.filter((p) => parts[p.key] > 0);
  const start = (i: number) => shown.slice(0, i).reduce((n, p) => n + parts[p.key], 0);
  // A figure that would sit under the majority line moves past it.
  const clear = (i: number) => (start(i) < MAJORITY && MAJORITY - start(i) < 4 ? { paddingInlineStart: `calc(${((MAJORITY - start(i)) / 120) * 100}% + 6px)` } : undefined);
  const segments: SeatBarSegment[] = shown.map((p, i) => ({ key: p.key, style: clear(i), seats: parts[p.key], color: FILL[p.key]!, label: parts[p.key], title: `${t(p.label)}: ${parts[p.key]}`, className: `pn-${p.key}` }));
  return (
    <li>
      <p className="pn-name"><b>{name}</b> <span>{when}</span></p>
      <SeatBar size="l" className="sb-fit" segments={segments} label={`${name}. ${shown.map((p) => `${t(p.label)}: ${parts[p.key]}`).join("; ")}. ${t("A majority is {0}.", MAJORITY)}`} />
    </li>
  );
}

function Cell({ poll, id, won, t, lang }: { poll: NextPoll; id: string; won: number | null; t: PageText; lang: Lang }) {
  const r = poll.results[id];
  if (!r) return <td className="none"><span aria-hidden="true">–</span><span className="pn-sr">{t("no separate figure")}</span></td>;
  // B'Yachad's 12 seats included Yesh Atid's, so a later Bennett figure has nothing to be compared with.
  const change = won === null || won === 0 || (id === "byachad" && !beforeSplit(poll)) ? null : r.seats - won;
  return (
    <td>
      <b>{r.seats}</b>
      <small>{r.belowThreshold ? (r.pct && localFigure(r.pct, lang)) || t("below 3.25%") : change === null ? "" : change === 0 ? t("same") : <bdi dir="ltr">{change > 0 ? `+${change}` : `−${-change}`}</bdi>}</small>
    </td>
  );
}

function Sources({ list, lang, t }: { list: NextSource[]; lang: Lang; t: PageText }) {
  return <p className="fig-src">{t("Sources:")} {list.map((s, i) => <span key={s.url}>{i > 0 && "; "}<SourceItems list={[{ name: s.name, url: s.url }]} lang={lang} />{s.lang === "en" || lang === "he" ? "" : ` ${t("(Hebrew)")}`}{s.date && <>, {mediumDate(s.date, lang)}</>}</span>)}</p>;
}

/** /polls-now: the seat polls taken since the election, one by one, beside the result and the Knesset as it stands. */
export default function PollsNowPage({ lang = "en" }: { lang?: Lang }) {
  const t = pageText(lang), w = pollWords(lang), to = (path: string) => editionPath(path, lang)!;
  const cols = nextPolls.slice(0, COLUMNS), gap = widestGap(), spread = gap ? Math.abs(gap.seats[0] - gap.seats[1]) : 0;
  const present = PARTS.filter((p) => today[p.key] > 0 || nextPolls.some((x) => rolesIn(x)[p.key] > 0));
  const unsplit = nextPolls.filter(beforeSplit), groups = GROUPS.map((g) => ({ ...g, lists: LISTS.filter((l) => l.group === g.id && (l.now > 0 || cols.some((p) => p.results[l.id]))) })).filter((g) => g.lists.length);
  return (
    <div className="wrap pn" data-testid="polls-now">
      <PageHead title={t("If Israel voted today")} standfirst={`${w.count()}${lang === "zh" ? "" : " "}${gap && spread >= 5
        ? t("The two newest disagree by {0} seats on {1}, so each poll is shown by itself, with no average.", spread, t(gap.list.name))
        : t("Each poll is shown by itself, with no average.")}`} />

      <section aria-labelledby="pn-gov">
        <h2 id="pn-gov" className="sec-h">{w.coalition()}</h2>
        <ul className="pn-bars">
          <Row name={t("The Knesset now")} when={t("seats as the factions sit today")} parts={today} t={t} />
          {nextPolls.map((p) => <Row key={p.id} name={w.title(p)} when={t("taken {0}", w.fieldwork(p))} parts={rolesIn(p)} t={t} />)}
        </ul>
        <ul className="fig-key">{present.map((p) => <li key={p.key}><span className={`pn-sw pn-${p.key}`} aria-hidden="true" />{t(p.label)}</li>)}</ul>
        <p className="fig-note">
          {t("The line marks {0} seats, a majority. The coalition parties are {1}. Ra'am voted for the government without joining it.", MAJORITY, w.list(LISTS.filter((l) => l.group === "coalition").map((l) => t(l.name))))}
          {unsplit.length > 0 && <> {t("{0} polled B'Yachad before Yesh Atid left it for the coalition, so its coalition total cannot be compared.", w.list(unsplit.map(w.title)))}</>}
        </p>
      </section>

      <section aria-labelledby="pn-lists">
        <h2 id="pn-lists" className="sec-h">{t("What each party would gain or lose")}</h2>
        <div className="pn-scroll" tabIndex={0} role="region" aria-labelledby="pn-lists">
          <table>
            <thead><tr>
              <th scope="col">{t("List")}</th><th scope="col">{t("Won")}<small>{shortDate(finalResult.election, lang)}</small></th><th scope="col">{t("Holds")}<small>{t("now")}</small></th>
              {cols.map((p) => <th scope="col" key={p.id} className="poll"><a href={`#${p.id}`}>{w.pollster(p.pollster)}</a><small>{shortDate(p.published, lang)}</small></th>)}
            </tr></thead>
            {groups.map((g) => (
              <tbody key={g.id}>
                <tr className="pn-group"><th scope="rowgroup" colSpan={3 + cols.length}>{t(g.label)}</th></tr>
                {g.lists.map((l) => (
                  <tr key={l.id}>
                    <th scope="row">{t(l.name)}</th>
                    {l.won === null ? <td className="none"><span aria-hidden="true">–</span><span className="pn-sr">{t("ran inside B'Yachad")}</span></td> : <td>{l.won}</td>}
                    <td>{l.now}</td>
                    {cols.map((p) => <Cell key={p.id} poll={p} id={l.id} won={l.won} t={t} lang={lang} />)}
                  </tr>
                ))}
                {g.id === "coalition" && <tr className="pn-total"><th scope="row">{t("Coalition parties together")}</th><td className="none"><span aria-hidden="true">–</span><span className="pn-sr">{t("not comparable")}</span></td><td>{today.coalition}</td>{cols.map((p) => <td key={p.id}>{coalitionIn(p) ?? <><span aria-hidden="true">–</span><span className="pn-sr">{t("not comparable")}</span></>}</td>)}</tr>}
              </tbody>
            ))}
          </table>
        </div>
        <p className="fig-note">
          {t("Small figures are the change from the seats won on October 27, or the share of the vote for a list below the 3.25% threshold. A dash means there is no separate figure.")}{" "}
          {t("B'Yachad won 12 seats with Yesh Atid inside it. In December, six of its members joined Yashar! and five sat as Yesh Atid, which left Bennett alone.")}
        </p>
      </section>

      <section aria-labelledby="pn-each">
        <h2 id="pn-each" className="sec-h">{t("Every poll since the election")}</h2>
        <ul className="pn-polls">
          {nextPolls.map((p) => (
            <li key={p.id} id={p.id}>
              <h3 className="sec-h3">{w.title(p)}</h3>
              <p className="pn-meta">{t("Taken {0}. Published {1}.", w.fieldwork(p), mediumDate(p.published, lang))} {!p.n ? t("Sample size not reported.") : p.margin ? t("{0} people, {1} points.", p.n.toLocaleString(locale(lang)), localFigure(p.margin, lang)) : t("{0} people.", p.n.toLocaleString(locale(lang)))}</p>
              {p.note && <p>{w.note(p.note)}</p>}
              {p.sources?.length ? <Sources list={p.sources} lang={lang} t={t} /> : p.url && <Sources list={[{ name: p.via ?? p.pollster, date: p.published, url: p.url }]} lang={lang} t={t} />}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="pn-opinion">
        <h2 id="pn-opinion" className="sec-h">{t("What voters say about the government")}</h2>
        <p className="note">{t("These polls asked for an opinion and, in the reports we found, gave no seats.")}</p>
        <ul className="pn-polls">
          {nextPollsData.opinion.map((o) => (
            <li key={o.id}>
              <h3 className="sec-h3">{t("{0}% satisfied, {1}% not", o.satisfied, o.dissatisfied)}</h3>
              <p className="pn-meta">{t("{0}. Taken {1}.", w.title(o), w.fieldwork(o))}</p>
              <p>{w.note(o.note)}</p>
              <Sources list={[o.source]} lang={lang} t={t} />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="pn-method">
        <h2 id="pn-method" className="sec-h">{t("How this page is kept")}</h2>
        <p className="note">
          {t("Once a day the site reads the polling table on Wikipedia's page for the next Israeli election. A poll goes up by itself if its seats add up to 120, we know the pollster, and no list moves more than {0} seats from that pollster's previous poll. Otherwise a person checks it first. Wikipedia misses some polls, and we add those by hand from news reports, last on {1}.", nextPollsData.config.maxSeatMove, mediumDate(nextPollsData.checkedByHand, lang))}
        </p>
        <p className="note">
          {t("A poll is a snapshot, and no election has been called. This page gives no odds that the government will fall.")}
        </p>
        <p className="note"><Link href={to("/polls")}>{t("Polls from before the election")}</Link> · <Link href={to("/results")}>{t("The results of the count")}</Link></p>
      </section>
    </div>
  );
}
