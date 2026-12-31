import { factionName } from "@/components/gov-graphics/names";
import { parties } from "@/lib/data";
import type { Faction } from "@/lib/government-in-office";
import { locale, type Lang } from "@/lib/i18n";
import { GOV_GRAPHICS } from "@/lib/i18n/gov-graphics";
import { KNESSET_TEXT } from "@/lib/i18n/knesset";
import { partyText } from "@/lib/i18n/overlay-text";
import { pageText } from "@/lib/i18n/page-text";
import { personName } from "@/lib/i18n/standing-home";
import { CASTS, contested, members } from "@/lib/knesset";
import { widgetVotes } from "@/lib/widget-items";
import Chamber from "./Chamber";
import { personColor } from "./Person";

/** The parties whose profile opens with a line on where they come from. The others open with campaign news, which has dated. */
const ORIGIN_LINE = new Set(["likud", "otzma", "shas", "yashar", "dem", "yb", "jl", "raam"]);

/** One faction for a reader who has just met its name in an article: how big it is, who it is, and how it has voted. */
export default function PartyWidget({ faction: f, lang }: { faction: Faction; lang: Lang }) {
  const t = pageText(lang), g = GOV_GRAPHICS[lang], k = KNESSET_TEXT[lang], n = (x: number) => x.toLocaleString(locale(lang)), name = factionName(f.id, lang), leader = personName(t(f.leader), lang), profile = f.id === f.partyId && ORIGIN_LINE.has(f.id) ? parties.find((p) => p.id === f.id) : undefined;
  // The vote that put the government in office, and the two newest laws passed or lost.
  const ours = new Set(members.filter((m) => m.faction === f.id).map((m) => m.id)), all = contested(widgetVotes()), votes = [...all.filter((v) => v.kind === "final").slice(0, 2), ...all.filter((v) => v.kind === "confidence").slice(0, 1)];
  const cast = (v: (typeof votes)[number]) => CASTS.map((c) => [c, v[c].filter((id) => ours.has(id)).length] as const).filter(([, x]) => x);
  return (
    <article className="ew-party" style={personColor(f.id)}>
      <h1 className="ew-h">{name}</h1>
      <p className="ew-when">{name === leader ? null : <>{t("Leader")}: <b>{leader}</b>. </>}{g.roles[f.role]}.</p>
      <div className="ew-two">
        <Chamber lang={lang} only={f.id} label={`${name}: ${n(f.seats)}, ${g.roles[f.role]}`}><b>{n(f.seats)}</b><span>{t("of 120 seats")}</span></Chamber>
        <div>
          {profile && <p className="ew-text">{partyText(profile, "who.0.text", lang).text}</p>}
          <p className="ew-text">{t(f.note)}</p>
        </div>
      </div>
      <h2 className="ew-h2">{t("How it has voted")}</h2>
      <ul className="ew-record">{votes.map((v) => { const c = cast(v); return <li key={v.id}><span>{k.votes[v.id]}</span> <b>{c.length ? c.map(([x, y]) => <span key={x}>{k.table.cast[x]} {n(y)}</span>) : k.table.cast.none}</b></li>; })}</ul>
    </article>
  );
}
