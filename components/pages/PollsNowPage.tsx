import Link from "next/link";
import PageHead from "@/components/PageHead";
import SeatBar, { type SeatBarSegment } from "@/components/SeatBar";
import { MAJORITY } from "@/lib/coalition";
import { mediumDate, shortDate } from "@/lib/format";
import { governmentInOffice, seatsOf } from "@/lib/government-in-office";
import { beforeSplit, coalitionFinding, coalitionIn, countFinding, LISTS, nextPolls, nextPollsData, pollTitle, rolesIn, widestGap, type Group, type NextPoll, type NextSource } from "@/lib/next-polls";
import "./polls-now.css";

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

function Row({ name, when, parts }: { name: string; when: string; parts: Parts }) {
  const shown = PARTS.filter((p) => parts[p.key] > 0);
  const start = (i: number) => shown.slice(0, i).reduce((n, p) => n + parts[p.key], 0);
  // A figure that would sit under the majority line moves past it.
  const clear = (i: number) => (start(i) < MAJORITY && MAJORITY - start(i) < 4 ? { paddingInlineStart: `calc(${((MAJORITY - start(i)) / 120) * 100}% + 6px)` } : undefined);
  const segments: SeatBarSegment[] = shown.map((p, i) => ({ key: p.key, style: clear(i), seats: parts[p.key], color: FILL[p.key]!, label: parts[p.key], title: `${p.label}: ${parts[p.key]}`, className: `pn-${p.key}` }));
  return (
    <li>
      <p className="pn-name"><b>{name}</b> <span>{when}</span></p>
      <SeatBar size="l" className="sb-fit" segments={segments} label={`${name}. ${shown.map((p) => `${p.label}: ${parts[p.key]}`).join("; ")}. A majority is ${MAJORITY}.`} />
    </li>
  );
}

function Cell({ poll, id, won }: { poll: NextPoll; id: string; won: number | null }) {
  const r = poll.results[id];
  if (!r) return <td className="none"><span aria-hidden="true">–</span><span className="pn-sr">no separate figure</span></td>;
  // B'Yachad's 12 seats included Yesh Atid's, so a later Bennett figure has nothing to be compared with.
  const change = won === null || won === 0 || (id === "byachad" && !beforeSplit(poll)) ? null : r.seats - won;
  return (
    <td>
      <b>{r.seats}</b>
      <small>{r.belowThreshold ? r.pct || "below 3.25%" : change === null ? "" : change === 0 ? "same" : change > 0 ? `+${change}` : `−${-change}`}</small>
    </td>
  );
}

function Sources({ list }: { list: NextSource[] }) {
  return <p className="fig-src">Sources: {list.map((s, i) => <span key={s.url}>{i > 0 && "; "}<a href={s.url} hrefLang={s.lang ?? "he"}>{s.name}</a>{s.lang === "en" ? "" : " (Hebrew)"}{s.date && <>, {mediumDate(s.date)}</>}</span>)}</p>;
}

/** /polls-now: the seat polls taken since the election, one by one, beside the result and the Knesset as it stands. English only for now. */
export default function PollsNowPage() {
  const cols = nextPolls.slice(0, COLUMNS), gap = widestGap(), spread = gap ? Math.abs(gap.seats[0] - gap.seats[1]) : 0;
  const present = PARTS.filter((p) => today[p.key] > 0 || nextPolls.some((x) => rolesIn(x)[p.key] > 0));
  const unsplit = nextPolls.filter(beforeSplit), groups = GROUPS.map((g) => ({ ...g, lists: LISTS.filter((l) => l.group === g.id && (l.now > 0 || cols.some((p) => p.results[l.id]))) })).filter((g) => g.lists.length);
  return (
    <div className="wrap pn" data-testid="polls-now">
      <PageHead title="If Israel voted today" standfirst={<>
        {countFinding()}{" "}
        {gap && spread >= 5
          ? <>The two newest disagree by {spread} seats on {gap.list.name}, so each poll is shown by itself, with no average.</>
          : <>Each poll is shown by itself, with no average.</>}
      </>} />

      <section aria-labelledby="pn-gov">
        <h2 id="pn-gov" className="sec-h">{coalitionFinding()}</h2>
        <ul className="pn-bars">
          <Row name="The Knesset now" when="seats as the factions sit today" parts={today} />
          {nextPolls.map((p) => <Row key={p.id} name={pollTitle(p)} when={`taken ${p.fieldwork}`} parts={rolesIn(p)} />)}
        </ul>
        <ul className="fig-key">{present.map((p) => <li key={p.key}><span className={`pn-sw pn-${p.key}`} aria-hidden="true" />{p.label}</li>)}</ul>
        <p className="fig-note">
          The line marks {MAJORITY} seats, a majority. The coalition parties are {new Intl.ListFormat("en").format(LISTS.filter((l) => l.group === "coalition").map((l) => l.name))}. Ra&apos;am voted for the government without joining it.
          {unsplit.length > 0 && <> {unsplit.map(pollTitle).join(" and ")} polled B&apos;Yachad before Yesh Atid left it for the coalition, so its coalition total cannot be compared.</>}
        </p>
      </section>

      <section aria-labelledby="pn-lists">
        <h2 id="pn-lists" className="sec-h">What each party would gain or lose</h2>
        <div className="pn-scroll" tabIndex={0} role="region" aria-labelledby="pn-lists">
          <table>
            <thead><tr>
              <th scope="col">List</th><th scope="col">Won<small>Oct 27</small></th><th scope="col">Holds<small>now</small></th>
              {cols.map((p) => <th scope="col" key={p.id} className="poll"><a href={`#${p.id}`}>{p.pollster}</a><small>{shortDate(p.published)}</small></th>)}
            </tr></thead>
            {groups.map((g) => (
              <tbody key={g.id}>
                <tr className="pn-group"><th scope="rowgroup" colSpan={3 + cols.length}>{g.label}</th></tr>
                {g.lists.map((l) => (
                  <tr key={l.id}>
                    <th scope="row">{l.name}</th>
                    {l.won === null ? <td className="none"><span aria-hidden="true">–</span><span className="pn-sr">ran inside B&apos;Yachad</span></td> : <td>{l.won}</td>}
                    <td>{l.now}</td>
                    {cols.map((p) => <Cell key={p.id} poll={p} id={l.id} won={l.won} />)}
                  </tr>
                ))}
                {g.id === "coalition" && <tr className="pn-total"><th scope="row">Coalition parties together</th><td className="none"><span aria-hidden="true">–</span><span className="pn-sr">not comparable</span></td><td>{today.coalition}</td>{cols.map((p) => <td key={p.id}>{coalitionIn(p) ?? <><span aria-hidden="true">–</span><span className="pn-sr">not comparable</span></>}</td>)}</tr>}
              </tbody>
            ))}
          </table>
        </div>
        <p className="fig-note">
          Small figures are the change from the seats won on October 27, or the share of the vote for a list below the 3.25% threshold. A dash means there is no separate figure.
          B&apos;Yachad won 12 seats with Yesh Atid inside it. In December, six of its members joined Yashar! and five sat as Yesh Atid, which left Bennett alone.
        </p>
      </section>

      <section aria-labelledby="pn-each">
        <h2 id="pn-each" className="sec-h">Every poll since the election</h2>
        <ul className="pn-polls">
          {nextPolls.map((p) => (
            <li key={p.id} id={p.id}>
              <h3 className="sec-h3">{pollTitle(p)}</h3>
              <p className="pn-meta">Taken {p.fieldwork}. Published {mediumDate(p.published)}. {p.n ? `${p.n.toLocaleString("en")} people${p.margin ? `, ${p.margin} points` : ""}.` : "Sample size not reported."}</p>
              {p.note && <p>{p.note}</p>}
              {p.sources?.length ? <Sources list={p.sources} /> : p.url && <Sources list={[{ name: p.via ?? p.pollster, date: p.published, url: p.url }]} />}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="pn-opinion">
        <h2 id="pn-opinion" className="sec-h">What voters say about the government</h2>
        <p className="note">These polls asked for an opinion and, in the reports we found, gave no seats.</p>
        <ul className="pn-polls">
          {nextPollsData.opinion.map((o) => (
            <li key={o.id}>
              <h3 className="sec-h3">{o.satisfied}% satisfied, {o.dissatisfied}% not</h3>
              <p className="pn-meta">{pollTitle({ pollster: o.pollster, firm: o.firm } as NextPoll)}. Taken {o.fieldwork}.</p>
              <p>{o.note}</p>
              <Sources list={[o.source]} />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="pn-method">
        <h2 id="pn-method" className="sec-h">How this page is kept</h2>
        <p className="note">
          Once a day the site reads the polling table on Wikipedia&apos;s page for the next Israeli election. A poll goes up by itself if its seats add up to 120, we know the pollster, and no list
          moves more than {nextPollsData.config.maxSeatMove} seats from that pollster&apos;s previous poll. Otherwise a person checks it first. Wikipedia misses some polls, and we add those by hand from news reports, last on {mediumDate(nextPollsData.checkedByHand)}.
        </p>
        <p className="note">
          A poll is a snapshot, and no election has been called. This page gives no odds that the government will fall. Polls from before the election are in <Link href="/polls">the campaign record</Link>, and the count is on <Link href="/results">the results page</Link>.
        </p>
      </section>
    </div>
  );
}
