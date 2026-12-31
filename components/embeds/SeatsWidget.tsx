import { factionName } from "@/components/gov-graphics/names";
import { factionsByRole } from "@/components/gov-graphics/paint";
import { SeatsHeading } from "@/components/gov-graphics/SeatsByRole";
import { ROLES, seatsOf } from "@/lib/government-in-office";
import { HALL_WORDS as T } from "@/lib/hall/words";
import { locale, type Lang } from "@/lib/i18n";
import { GOV_GRAPHICS } from "@/lib/i18n/gov-graphics";
import { pageText } from "@/lib/i18n/page-text";
import Chamber from "./Chamber";
import Person from "./Person";

const LOOK = { coalition: "solid", support: "half", abstained: "soft", opposition: "soft" } as const;

/** Who governs, in one picture: 120 people, the line at 61, and every party by what it does for the government. No script. */
export default function SeatsWidget({ lang, brief }: { lang: Lang; /** The short one at /embed/seats/now: parties run on in a line. */ brief?: boolean }) {
  const r = GOV_GRAPHICS[lang].roles, t = pageText(lang), n = (x: number) => x.toLocaleString(locale(lang)), roles = ROLES.filter((x) => seatsOf(x) > 0);
  return (
    <article className={`ew-seats${brief ? " brief" : ""}`} data-testid="gg-seats">
      <h1 className="ew-h"><SeatsHeading lang={lang} /></h1>
      <div className="ew-house">
        <Chamber lang={lang} label={roles.map((x) => `${r[x]}: ${n(seatsOf(x))}`).join("; ")}>
          {!brief && <><b>{n(seatsOf("coalition"))}</b><span>{t(T.inGov)}</span>{factionsByRole("support").map((f) => <span key={f.id}>{t(T.from, n(f.seats), factionName(f.id, lang))}</span>)}</>}
        </Chamber>
        <div className="ew-roles">
          {[roles.filter((x) => x === "coalition" || x === "support"), roles.filter((x) => x === "abstained" || x === "opposition")].map((side) => <div key={side[0]}>{side.map((x) => (
            <section key={x}>
              <h2><b>{n(seatsOf(x))}</b> {r[x]}</h2>
              <ul>{[...factionsByRole(x)].sort((a, b) => b.seats - a.seats).map((f) => <li key={f.id}><Person party={f.id} look={LOOK[x]} /><span>{factionName(f.id, lang)}</span> <b>{n(f.seats)}</b></li>)}</ul>
            </section>
          ))}</div>)}
        </div>
      </div>
    </article>
  );
}
