import type { CSSProperties } from "react";
import { factionName } from "@/components/gov-graphics/names";
import { factionsByRole, paint } from "@/components/gov-graphics/paint";
import "@/components/party-stroke.css";
import { MAJORITY } from "@/lib/coalition";
import { mediumDate } from "@/lib/format";
import { governmentInOffice as g, ROLES } from "@/lib/government-in-office";
import { locale, type Lang } from "@/lib/i18n";
import { KNESSET_TEXT } from "@/lib/i18n/knesset";
import { pageText } from "@/lib/i18n/page-text";
import { brokeRanks, castOf, couldVote, members, type Member, type PlenumVote } from "@/lib/knesset";
import { nameIn } from "@/lib/knesset-people";

/** Parties in the order the site's seat figures draw them, so two similar colours do not touch. */
const ORDER = ROLES.flatMap((r) => factionsByRole(r).map((f) => f.id));
const COMMA: Partial<Record<Lang, string>> = { ar: "، ", fa: "، ", zh: "、" };

/** One recorded vote: each square is a member in their party's colour, then every member by name. No script needed. `about` is a sentence on what the vote did, where the site has one. */
export default function VoteWidget({ vote: v, about, lang }: { vote: PlenumVote; about?: string; lang: Lang }) {
  const k = KNESSET_TEXT[lang], t = pageText(lang), n = (x: number) => x.toLocaleString(locale(lang)), day = v.at.slice(0, 10), house = members.filter((m) => couldVote(v, m));
  const groups = (["for", "against", "abstained", "present", "none"] as const)
    .map((c) => ({ c, label: k.table.cast[c], parties: ORDER.map((id) => ({ id, list: house.filter((m) => m.faction === id && (castOf(v, m.id) ?? "none") === c) })).filter((p) => p.list.length) }))
    .map((x) => ({ ...x, size: x.parties.reduce((s, p) => s + p.list.length, 0) })).filter((x) => x.size || x.c === "for" || x.c === "against");
  const square = (id: string) => ({ className: "pstroke", style: paint(g.factions.find((f) => f.id === id)!) as CSSProperties });
  const name = (m: Member) => nameIn(m, lang).text;
  return (
    <article className="ew-vote">
      <h1 className="ew-h">{k.votes[v.id] ?? <bdi lang="he">{v.title}</bdi>}</h1>
      <p className="ew-when">{t("Knesset vote")}, <time dateTime={day}>{mediumDate(day, lang)}</time></p>
      {about && <p className="ew-text">{about}</p>}
      <div className="ew-sides">
        {groups.map((x) => (
          <section key={x.c} className={`ew-side ew-${x.c}`}>
            <h2><b>{n(x.size)}</b> {x.label}{x.c === "for" && v.kind === "noConfidence" && <small>{t("{0} needed.", MAJORITY)}</small>}</h2>
            <div className="ew-squares" aria-hidden="true">{x.parties.flatMap((p) => p.list.map((m) => { const q = square(p.id); return <i key={m.id} className={`${q.className}${brokeRanks(v, m) ? " broke" : ""}`} style={q.style} title={`${name(m)}, ${factionName(p.id, lang)}`} />; }))}</div>
            <ul>{x.parties.map((p) => <li key={p.id}><i {...square(p.id)} aria-hidden="true" />{factionName(p.id, lang)} <b>{n(p.list.length)}</b></li>)}</ul>
          </section>
        ))}
      </div>
      {house.some((m) => brokeRanks(v, m)) && <p className="ew-note">{t("Outlined squares voted against their own party.")}</p>}
      <details>
        <summary>{t("How each member voted")}</summary>
        {groups.filter((x) => x.size).map((x) => <div key={x.c} className="ew-names"><h3>{x.label}</h3>{x.parties.map((p) => <p key={p.id}><b>{factionName(p.id, lang)}:</b> {p.list.map(name).join(COMMA[lang] ?? ", ")}</p>)}</div>)}
        <p className="ew-note">{k.broke.note}</p>
      </details>
    </article>
  );
}
