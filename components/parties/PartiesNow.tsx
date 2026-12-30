import Link from "next/link";
import { governmentInOffice as g, ROLES, seatsOf, type Role } from "@/lib/government-in-office";
import { currentElection } from "@/lib/political-record/elections";
import { paint } from "@/components/gov-graphics/paint";
import "@/components/party-stroke.css";
import "@/components/gov-graphics/gov-graphics.css";
import { mediumDate } from "@/lib/format";
import { editionPath, type Lang } from "@/lib/i18n";
import { pageText } from "@/lib/i18n/page-text";
import "./parties-now.css";

const ROLE: Record<Role, string> = { coalition: "In the coalition", support: "Supports from outside", abstained: "Abstained", opposition: "In the opposition" };

/** The record describes the Knesset elected in the election the site is on. */
export const partiesNowApplies = () => g.electionId === currentElection().id;

/** Every faction in the Knesset by the side it is on, each linked to the profile of the list it was elected on. */
export default function PartiesNow({ lang = "en" }: { lang?: Lang }) {
  const t = pageText(lang);
  return (
    <section className="psn" aria-labelledby="psn-h" data-testid="parties-now">
      <h2 id="psn-h" className="sec-h">{t("Who leads each party")}</h2>
      <div className="psn-cols">
        {ROLES.map((r) => (
          <div key={r}>
            <h3>{t(ROLE[r])} <b>{seatsOf(r)}</b></h3>
            <ul>
              {g.factions.filter((f) => f.role === r).sort((a, b) => b.seats - a.seats).map((f) => (
                <li key={f.id}>
                  <i className={`gg-sw pstroke gg-${r}`} style={paint(f)} aria-hidden="true" />
                  <span>{f.partyId ? <Link href={editionPath(`/parties/${f.partyId}`, lang)!}>{t(f.name)}</Link> : t(f.name)}{f.leader !== f.name && <small>{t(f.leader)}</small>}</span>
                  <b>{f.seats}</b>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <p className="fig-src">{t("Seats are the factions as they sit now, checked {0}.", mediumDate(g.checked, lang))}</p>
      <p><Link href={editionPath("/opposition", lang)!}>{t("What divides the opposition")}</Link> · <Link href={editionPath("/government", lang)!}>{t("How the government works")}</Link></p>
    </section>
  );
}
