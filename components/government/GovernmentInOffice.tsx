import Link from "next/link";
import { MAJORITY } from "@/lib/coalition";
import { mediumDate } from "@/lib/format";
import { israelDate } from "@/lib/home-since";
import { governmentInOffice as g, ROLES, seatsOf, shortOfMajority, stepState, type GovSource, type Role } from "@/lib/government-in-office";
import "./government-in-office.css";

const TOTAL = 120;
const ROLE: Record<Role, string> = { coalition: "In the coalition", support: "Outside support", abstained: "Abstained", opposition: "Opposition" };
const STATE = { done: "Done", missed: "Deadline missed", ahead: "Ahead", passed: "Date passed, not yet checked" } as const;
const BASIS = { law: "Set by law", agreement: "Coalition agreement", reported: "Press reports" } as const;

function Srcs({ list }: { list: GovSource[] }) {
  return (
    <p className="fig-src">
      {list.map((s, i) => <span key={s.url}>{i > 0 && "; "}<a href={s.url}>{s.name}</a>{s.date && <>, {mediumDate(s.date)}</>}</span>)}
    </p>
  );
}

/** The house as 120 seats on one line, in the order that answers the question: coalition, outside support, abstainers, opposition. */
function House() {
  const summary = ROLES.map((r) => `${ROLE[r]} ${seatsOf(r)}`).join(", ");
  return (
    <figure className="gio-house" data-testid="gio-house">
      <div className="gio-bar" role="img" aria-label={`The Knesset's 120 seats: ${summary}. A majority is ${MAJORITY}.`}>
        {ROLES.map((r) => <span key={r} className={`gio-part ${r}`} style={{ inlineSize: `${(seatsOf(r) / TOTAL) * 100}%` }}><b>{seatsOf(r)}</b></span>)}
        <i className="gio-maj" style={{ insetInlineStart: `${(MAJORITY / TOTAL) * 100}%` }}><span>{MAJORITY}</span></i>
      </div>
      <ul className="gio-key">{ROLES.map((r) => <li key={r}><span className={`gio-sw ${r}`} aria-hidden="true" />{ROLE[r]} <b>{seatsOf(r)}</b></li>)}</ul>
      <figcaption>
        The coalition is {shortOfMajority()} seats short of {MAJORITY}. It won its confidence vote {g.vote.for} to {g.vote.against}, with {g.vote.abstained} abstaining and {g.vote.absent} absent. {g.vote.note} Seats are the factions as they sit now, after B&apos;Yachad and Religious Zionism–Zehut split.
      </figcaption>
      <Srcs list={[g.vote.source]} />
    </figure>
  );
}

/** The government in office (English): who is in it, what its agreements promise, where it strains, and how it could end. */
export default function GovernmentInOffice({ now }: { now: number }) {
  const today = israelDate(now);
  return (
    <div className="gio" data-testid="government-in-office">
      <House />

      <section aria-labelledby="gio-end">
        <h2 id="gio-end">How it could end</h2>
        <p className="gio-lead">These are the main routes. A partner leaving does not end the government by itself. <Link href="/government/how-it-could-end">Try the votes and see what follows each</Link>.</p>
        <ul className="gio-exits">
          {g.exits.map((e) => <li key={e.id}><h3>{e.title}</h3><p className="gio-need">{e.need}</p><p>{e.text}</p><Srcs list={e.sources} /></li>)}
        </ul>
      </section>

      <section aria-labelledby="gio-dates">
        <h2 id="gio-dates">The dates to watch</h2>
        <ol className="gio-dates">
          {g.dates.map((d) => {
            const state = stepState(d, today);
            return (
              <li key={d.date + d.title} className={state}>
                <time dateTime={d.date}>{d.approx && "About "}{mediumDate(d.date)}</time>
                <div><h3>{d.title}</h3><p>{d.text}</p><p className="gio-tags"><b>{STATE[state]}</b> · {BASIS[d.basis]} · <a href={d.source.url}>{d.source.name}</a>{d.source.date && <>, {mediumDate(d.source.date)}</>}</p></div>
              </li>
            );
          })}
        </ol>
      </section>

      <section aria-labelledby="gio-tensions">
        <h2 id="gio-tensions">Where it strains</h2>
        <ul className="gio-tensions">
          {g.tensions.map((t) => <li key={t.id}><h3>{t.title}</h3><p className="gio-need">{t.between}</p><p>{t.text}</p><Srcs list={t.sources} /></li>)}
        </ul>
      </section>

      <section aria-labelledby="gio-who">
        <h2 id="gio-who">Who is in and who is out</h2>
        <div className="gio-scroll" tabIndex={0} role="region" aria-labelledby="gio-who">
          <table>
            <thead><tr><th scope="col">Faction</th><th scope="col">Seats</th><th scope="col">Led by</th><th scope="col">Where it stands</th></tr></thead>
            {ROLES.map((r) => (
              <tbody key={r}>
                <tr className="gio-group"><th scope="rowgroup" colSpan={4}>{ROLE[r]} · {seatsOf(r)}</th></tr>
                {g.factions.filter((f) => f.role === r).map((f) => (
                  <tr key={f.id}><th scope="row">{f.partyId === f.id ? <Link href={`/parties/${f.id}`}>{f.name}</Link> : f.name}</th><td className="n">{f.seats}</td><td>{f.leader}</td><td>{f.note}</td></tr>
                ))}
              </tbody>
            ))}
          </table>
        </div>
        <Srcs list={g.factionsSources} />
      </section>

      <section aria-labelledby="gio-promises">
        <h2 id="gio-promises">What the coalition agreements promise</h2>
        <p className="gio-lead">Each partner signed its own agreement with Eisenkot&apos;s party. These are commitments between parties, not laws, and the spending in them still needs a budget. <Link href="/government/agreements">Read them clause by clause, and see which promises have been kept</Link>.</p>
        <dl className="gio-promises">
          {g.promises.map((p) => <div key={p.topic}><dt>{p.topic}</dt><dd>{p.text} <span className="fig-src"><a href={p.source.url}>{p.source.name}</a>{p.source.date && <>, {mediumDate(p.source.date)}</>}</span></dd></div>)}
        </dl>
      </section>
      <p className="gio-checked">Checked {mediumDate(g.checked)}. This page gives no odds on how long the government will last.</p>
    </div>
  );
}
