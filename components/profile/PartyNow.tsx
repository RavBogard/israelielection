import Link from "next/link";
import { mediumDate } from "@/lib/format";
import { OUTCOME_LABEL, OUTCOMES, type PartyNow as Now } from "@/lib/party-now";
import SourceLine from "./SourceLine";
import "./party-now.css";

const ROLE = { coalition: "In the coalition", support: "Supports from outside", abstained: "Neither side", opposition: "Opposition" } as const;

/** The top of an English profile once a government is in office: standing, seats, offices, then the pledges and what became of them. */
export default function PartyNow({ now, name }: { now: Now; name: string }) {
  const counts = OUTCOMES.map((o) => ({ o, n: now.pledges.filter((p) => p.outcome === o).length })).filter((x) => x.n > 0);
  const inKnesset = now.seats > 0;
  return (
    <div className="pn" data-testid="party-now">
      <section className="pn-top" aria-labelledby="pn-role">
        <div>
          <h2 id="pn-role">{now.status}</h2>
          <p className="pn-lead">{now.now}</p>
          <SourceLine list={now.sources} />
        </div>
        {inKnesset && (
          <dl className="pn-seats">
            <div><dt>Won on October 27</dt><dd>{now.elected}</dd></div>
            {now.factions.length > 1
              ? now.factions.map((f) => <div key={f.id}><dt>{f.name} now<small>{ROLE[f.role]}</small></dt><dd>{f.seats}</dd></div>)
              : <div><dt>Seats now<small>{ROLE[now.factions[0].role]}</small></dt><dd>{now.seats}</dd></div>}
          </dl>
        )}
      </section>

      {now.posts.length > 0 && (
        <section aria-labelledby="pn-posts">
          <h2 id="pn-posts">Offices it holds</h2>
          <dl className="pn-posts">{now.posts.map((p) => <div key={p.title}><dt>{p.title}</dt><dd>{p.person}</dd></div>)}</dl>
        </section>
      )}

      {now.pledges.length > 0 && (
        <section aria-labelledby="pn-pledges">
          <h2 id="pn-pledges">What it promised, and what happened</h2>
          <p className="pn-count">{counts.map(({ o, n }) => <span key={o}><i className={`pn-mark ${o}`} aria-hidden="true" />{OUTCOME_LABEL[o]} <b>{n}</b></span>)}</p>
          <ul className="pn-pledges">
            {now.pledges.map((p) => (
              <li key={p.text}>
                <div>
                  <h3>{p.text}</h3>
                  <p className="fig-src">{p.saidUrl ? <a href={p.saidUrl}>{p.said}</a> : p.said}</p>
                </div>
                <div>
                  <p className="pn-outcome"><i className={`pn-mark ${p.outcome}`} aria-hidden="true" />{p.label ?? OUTCOME_LABEL[p.outcome]}</p>
                  <p>{p.what}</p>
                  <SourceLine list={p.sources} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
      <p className="pn-checked">
        Checked {mediumDate(now.checked)}. The outcomes are this site&apos;s reading of the sources beside them.{" "}
        <Link href="/government">The government</Link> · <Link href="/opposition">The opposition</Link>
      </p>
      <h2 className="pn-before">Before the vote: {name}&apos;s campaign profile</h2>
    </div>
  );
}
