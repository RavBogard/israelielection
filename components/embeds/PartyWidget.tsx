import SeatBar from "@/components/SeatBar";
import { factionName } from "@/components/gov-graphics/names";
import { factionsByRole, paint } from "@/components/gov-graphics/paint";
import "@/components/gov-graphics/gov-graphics.css";
import "@/components/party-stroke.css";
import { parties } from "@/lib/data";
import { ROLES, type Faction } from "@/lib/government-in-office";
import { locale, type Lang } from "@/lib/i18n";
import { GOV_GRAPHICS } from "@/lib/i18n/gov-graphics";
import { partyText } from "@/lib/i18n/overlay-text";
import { pageText } from "@/lib/i18n/page-text";
import { personName } from "@/lib/i18n/standing-home";

/** The parties whose profile opens with a line on where they come from. The others open with campaign news, which has dated. */
const ORIGIN_LINE = new Set(["likud", "otzma", "shas", "yashar", "dem", "yb", "jl", "raam"]);

/** One faction for a reader who has just met its name in an article. */
export default function PartyWidget({ faction: f, lang }: { faction: Faction; lang: Lang }) {
  const t = pageText(lang), g = GOV_GRAPHICS[lang], n = (x: number) => x.toLocaleString(locale(lang)), profile = f.id === f.partyId && ORIGIN_LINE.has(f.id) ? parties.find((p) => p.id === f.id) : undefined;
  return (
    <article className="ew-party" style={paint(f)}>
      <h1 className="ew-h">{factionName(f.id, lang)}</h1>
      <p className="ew-facts"><b>{n(f.seats)}</b> <span>{t("of 120 seats")}<br />{g.roles[f.role]}</span></p>
      <div className="gg gg-inhouse">
        <SeatBar size="m" label={`${factionName(f.id, lang)}: ${n(f.seats)}, ${g.roles[f.role]}`}
          segments={ROLES.flatMap((r) => factionsByRole(r).map((x) => ({ key: x.id, seats: x.seats, color: x.id === f.id ? "transparent" : "var(--cell)", className: x.id === f.id ? `pstroke gg-${r}` : "gg-other", style: x.id === f.id ? paint(x) : undefined, title: `${factionName(x.id, lang)} ${n(x.seats)}, ${g.roles[r]}` })))} />
      </div>
      <p className="ew-text"><b>{t("Leader")}:</b> {personName(t(f.leader), lang)}</p>
      <p className="ew-text">{t(f.note)}</p>
      {profile && <p className="ew-text">{partyText(profile, "who.0.text", lang).text} <small>({profile.who[0].source})</small></p>}
    </article>
  );
}
