import { localFigure } from "@/lib/i18n/figures";
import Fold from "@/components/Fold";
import SeatBar, { type SeatBarSegment } from "@/components/SeatBar";
import { MAJORITY } from "@/lib/coalition";
import { SourceItems } from "@/components/SourceList";
import { mediumDate, shortDate } from "@/lib/format";
import { finalResult } from "@/lib/final-result";
import { governmentInOffice, seatsOf } from "@/lib/government-in-office";
import { locale, type Lang } from "@/lib/i18n";
import { pageText } from "@/lib/i18n/page-text";
import type { PageText } from "@/lib/i18n/page-text-client";
import { beforeSplit, coalitionIn, LISTS, nextPolls, rolesIn, widestGap, type Group, type NextPoll, type NextSource } from "@/lib/next-polls";
import { pollWords } from "@/lib/next-polls-text";
import "./polls-now.css";

/** The table shows the newest polls; every poll is listed in full under it, both folded shut. */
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

/** If Israel voted today, on the page about whether the government lasts: the seat polls taken since the election, beside the Knesset as it stands. */
export default function NextPolls({ lang = "en" }: { lang?: Lang }) {
  const t = pageText(lang), w = pollWords(lang);
  const cols = nextPolls.slice(0, COLUMNS), gap = widestGap(), spread = gap ? Math.abs(gap.seats[0] - gap.seats[1]) : 0;
  const present = PARTS.filter((p) => today[p.key] > 0 || cols.some((x) => rolesIn(x)[p.key] > 0));
  const unsplit = cols.filter(beforeSplit), groups = GROUPS.map((g) => ({ ...g, lists: LISTS.filter((l) => l.group === g.id && (l.now > 0 || cols.some((p) => p.results[l.id]))) })).filter((g) => g.lists.length);
  return (
    <section id="polls" className="pn" aria-labelledby="polls-h" data-testid="polls-now">
      <h2 id="polls-h">{t("If Israel voted today")}</h2>
      <p className="gio-lead">{`${w.count()}${lang === "zh" ? "" : " "}${gap && spread >= 5
        ? t("The two newest disagree by {0} seats on {1}, so each poll is shown by itself, with no average.", spread, t(gap.list.name))
        : t("Each poll is shown by itself, with no average.")}`}</p>
      <h3>{w.coalition(cols)}</h3>
        <ul className="pn-bars">
          <Row name={t("The Knesset now")} when={t("seats as the factions sit today")} parts={today} t={t} />
          {cols.map((p) => <Row key={p.id} name={w.title(p)} when={t("taken {0}", w.fieldwork(p))} parts={rolesIn(p)} t={t} />)}
        </ul>
        <ul className="fig-key">{present.map((p) => <li key={p.key}><span className={`pn-sw pn-${p.key}`} aria-hidden="true" />{t(p.label)}</li>)}</ul>
        <p className="fig-note">
          {t("The line marks {0} seats, a majority. The coalition parties are {1}. Ra'am voted for the government without joining it.", MAJORITY, w.list(LISTS.filter((l) => l.group === "coalition").map((l) => t(l.name))))}
          {unsplit.length > 0 && <> {t("{0} polled B'Yachad before Yesh Atid left it for the coalition, so its coalition total cannot be compared.", w.list(unsplit.map(w.title)))}</>}
        </p>
      <Fold id="poll-table" title={t("What each party would gain or lose")} note={t("Every poll since the election")}>
        <div className="pn-scroll" tabIndex={0} role="region" aria-label={t("What each party would gain or lose")}>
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
      </Fold>
      <p className="fig-src">{t("A poll is a snapshot, and no election has been called. This page gives no odds that the government will fall.")}</p>
    </section>
  );
}
