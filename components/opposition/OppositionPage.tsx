import Link from "next/link";
import PageHead from "@/components/PageHead";
import SourceLine from "@/components/profile/SourceLine";
import { KNESSET, MAJORITY } from "@/lib/coalition";
import { mediumDate, shortDate } from "@/lib/format";
import { campFactions, campSeats, opposition as o } from "@/lib/party-now";
import "./opposition.css";

const pct = (n: number) => `${(n / KNESSET) * 100}%`;

/** The 120 seats: the camps outside the government in order, then the coalition as one block. */
function Camps() {
  const outside = o.camps.reduce((n, c) => n + campSeats(c), 0);
  return (
    <figure className="opp-fig" data-testid="opp-camps">
      <div className="opp-bar" role="img" aria-label={`${outside} of ${KNESSET} seats are outside the government: ${o.camps.map((c) => `${c.name} ${campSeats(c)}`).join(", ")}. The coalition has ${KNESSET - outside}.`}>
        {o.camps.map((c) => <span key={c.id} className={`opp-part ${c.id}`} style={{ inlineSize: pct(campSeats(c)) }}>{campSeats(c) > 3 && <b>{campSeats(c)}</b>}</span>)}
        <span className="opp-part gov" style={{ inlineSize: pct(KNESSET - outside) }}><b>{KNESSET - outside}</b></span>
      </div>
      <ul className="opp-camps">
        {o.camps.map((c) => (
          <li key={c.id}>
            <h2><i className={`opp-sw ${c.id}`} aria-hidden="true" />{c.name} <b>{campSeats(c)}</b></h2>
            <p className="opp-wants">{c.wants}</p>
            <p>{c.text}</p>
            <p className="opp-links">{campFactions(c).map((f, i) => <span key={f.id}>{i > 0 && ", "}{f.partyId ? <Link href={`/parties/${f.partyId}`}>{f.name}</Link> : f.name}{campFactions(c).length > 1 && ` ${f.seats}`}</span>)}</p>
            <SourceLine list={c.sources} />
          </li>
        ))}
      </ul>
      <figcaption className="fig-src">Seats as the factions sit now. The remaining <i className="opp-sw gov" aria-hidden="true" /> {KNESSET - outside} belong to the coalition.</figcaption>
    </figure>
  );
}

/** What each camp did on the four votes that decided who governs. */
function Votes() {
  return (
    <section aria-labelledby="opp-votes">
      <h2 id="opp-votes">How each camp voted</h2>
      <p className="opp-lead">Only Netanyahu&apos;s bloc has been on the same side every time.</p>
      <div className="opp-scroll" tabIndex={0} role="region" aria-labelledby="opp-votes">
        <table>
          <thead><tr><th scope="col">Vote</th>{o.camps.map((c) => <th scope="col" key={c.id}>{c.name}</th>)}</tr></thead>
          <tbody>
            {o.votes.map((v) => (
              <tr key={v.id}>
                <th scope="row"><small>{shortDate(v.date)}</small>{v.title}<small>{v.result}</small></th>
                {o.camps.map((c) => <td key={c.id} className={v.cells[c.id][0]}><small>{c.name}</small>{v.cells[c.id][1]}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="opp-key"><span><i className="with" aria-hidden="true" />Helped Netanyahu&apos;s side</span><span><i className="against" aria-hidden="true" />Helped Eisenkot&apos;s side</span><span><i className="neither" aria-hidden="true" />Neither</span></p>
      <p className="fig-src">{o.votes.filter((v) => v.note).map((v) => `${shortDate(v.date)}: ${v.note}`).join(" ")}</p>
      <SourceLine list={o.votes.map((v) => v.source)} />
    </section>
  );
}

function Arithmetic() {
  const total = o.math.parts.reduce((n, p) => n + p.seats, 0);
  return (
    <section aria-labelledby="opp-math">
      <h2 id="opp-math">Why it cannot simply take over</h2>
      <div className="opp-bar opp-need" role="img" aria-label={`${o.math.parts.map((p) => `${p.label} ${p.seats}`).join(", ")}: ${total} together, ${MAJORITY - total} short of ${MAJORITY}.`}>
        {o.math.parts.map((p, i) => <span key={p.label} className={`opp-part m${i}`} style={{ inlineSize: pct(p.seats) }}>{p.seats > 3 && <b>{p.seats}</b>}</span>)}
        <span className="opp-part gap" style={{ inlineSize: pct(MAJORITY - total) }}><b>{MAJORITY - total}</b></span>
        <i className="opp-maj" style={{ insetInlineStart: pct(MAJORITY) }}><span>{MAJORITY}</span></i>
      </div>
      <ul className="opp-legend">
        {o.math.parts.map((p, i) => <li key={p.label}><i className={`opp-sw m${i}`} aria-hidden="true" />{p.label} <b>{p.seats}</b></li>)}
        <li><i className="opp-sw gap" aria-hidden="true" />Missing <b>{MAJORITY - total}</b></li>
      </ul>
      <p>{o.math.text}</p>
      <p>Bringing the government down is easier than replacing it. <Link href="/government">The government page</Link> sets out each way it could end.</p>
      <SourceLine list={o.math.sources} />
    </section>
  );
}

/** The opposition (English): its camps, how they voted, the arithmetic of replacing the government, and what divides them. */
export default function OppositionPage() {
  return (
    <div className="wrap opp">
      <PageHead title="The opposition" standfirst={o.standfirst} />
      <Camps />
      <Votes />
      <Arithmetic />
      <section aria-labelledby="opp-rifts">
        <h2 id="opp-rifts">What divides them</h2>
        <ul className="opp-rifts">
          {o.rifts.map((r) => <li key={r.id}><h3>{r.title}</h3><p className="opp-wants">{r.between}</p><p>{r.text}</p><SourceLine list={r.sources} /></li>)}
        </ul>
      </section>
      <section aria-labelledby="opp-posts">
        <h2 id="opp-posts">What power it has in the Knesset</h2>
        <p>{o.posts.text}</p>
        <SourceLine list={o.posts.sources} />
      </section>
      <p className="opp-checked">Checked {mediumDate(o.checked)}. This page gives no odds on whether the opposition will succeed.</p>
    </div>
  );
}
