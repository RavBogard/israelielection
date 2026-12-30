import Link from "next/link";
import { governmentInOffice as g, ROLES, seatsOf, type Role } from "@/lib/government-in-office";
import { currentElection } from "@/lib/political-record/elections";
import { partyColor } from "@/lib/party-colors";
import { mediumDate } from "@/lib/format";
import "./parties-now.css";

const ROLE: Record<Role, string> = { coalition: "In the coalition", support: "Supports from outside", abstained: "Abstained", opposition: "In the opposition" };

/** The record describes the Knesset elected in the election the site is on. */
export const partiesNowApplies = () => g.electionId === currentElection().id;

/** Every faction in the Knesset by the side it is on, each linked to the profile of the list it was elected on. */
export default function PartiesNow() {
  return (
    <section className="psn" aria-labelledby="psn-h" data-testid="parties-now">
      <h2 id="psn-h" className="sec-h">Which side each party is on now</h2>
      <div className="psn-cols">
        {ROLES.map((r) => (
          <div key={r}>
            <h3>{ROLE[r]} <b>{seatsOf(r)}</b></h3>
            <ul>
              {g.factions.filter((f) => f.role === r).sort((a, b) => b.seats - a.seats).map((f) => (
                <li key={f.id}>
                  <i style={{ background: partyColor(f.partyId ?? f.id) }} aria-hidden="true" />
                  <span>{f.partyId ? <Link href={`/parties/${f.partyId}`}>{f.name}</Link> : f.name}{f.leader !== f.name && <small>{f.leader}</small>}</span>
                  <b>{f.seats}</b>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="fig-src">Seats are the factions as they sit now, checked {mediumDate(g.checked)}.</p>
      <p><Link href="/opposition">What divides the opposition</Link> · <Link href="/government">How the government works</Link></p>
    </section>
  );
}
