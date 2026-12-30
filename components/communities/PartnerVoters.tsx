import Link from "next/link";
import { mediumDate } from "@/lib/format";
import { checked, partners, TOPICS } from "@/lib/partner-voters";
import PartnerTowns from "./PartnerTowns";
import "./government-voters.css";

/** For each party the government rests on: whose towns back it, and what it asked for and got on three disputes. */
export default function PartnerVoters() {
  return (
    <section className="gv" aria-labelledby="gv-h">
      <h2 id="gv-h">Who each partner answers to</h2>
      <p className="gv-dek">The five coalition parties and Ra&apos;am: the kinds of towns where each is strongest, what it told voters, and what the agreements gave it.</p>
      {partners.map((p) => (
        <article key={p.id} className="gv-partner" id={`partner-${p.id}`}>
          <h3>{p.name} <small>{p.inCoalition ? `${p.seats} coalition seats` : `${p.seats} seats, outside the coalition`}</small></h3>
          <PartnerTowns id={p.id} name={p.name} national={p.share} />
          <dl>
            {p.topics.map((t) => (
              <div key={t.id}>
                <dt><Link href={TOPICS.find((x) => x.id === t.id)!.href}>{TOPICS.find((x) => x.id === t.id)!.name}</Link></dt>
                <dd><b>Told voters</b> {t.asked ?? "We found no stated position."} {t.source && <span className="fig-src"><a href={t.source.url}>{t.source.name}</a>{!/\d{4}/.test(t.source.name) && t.source.date && `, ${t.source.date}`}</span>}</dd>
                <dd><b>{p.inCoalition ? "Got" : "Stands now"}</b> {t.got ?? (p.inCoalition ? "We found no clause for it in the agreements." : "It signed no agreement.")} {t.clauses.length > 0 && <span className="fig-src">{t.clauses.map((c, i) => <span key={c.label}>{i > 0 && "; "}<a href={c.url}>{c.label}</a></span>)}</span>}</dd>
              </div>
            ))}
          </dl>
        </article>
      ))}
      <p className="fig-note">The bars show how towns voted, which is not the same as how a community voted. Some settlements are also Haredi cities or Religious Zionist towns, so the groups overlap. Yesh Atid and B&apos;Yachad ran as one list. Five of its twelve members now sit as Yesh Atid, six joined Yashar!, and Naftali Bennett is in opposition.</p>
      <p className="fig-src">Town votes: Central Elections Committee file by locality, set against the certified result. Positions and agreements checked {mediumDate(checked)}; <Link href="/government/agreements">read the agreements clause by clause</Link>. <Link href="/results/voters">How Israel voted in 2026</Link>.</p>
    </section>
  );
}
