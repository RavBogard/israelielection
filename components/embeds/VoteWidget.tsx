import { factionName } from "@/components/gov-graphics/names";
import { MAJORITY } from "@/lib/coalition";
import { mediumDate } from "@/lib/format";
import { ORDER } from "@/lib/hall/colors";
import { locale, type Lang } from "@/lib/i18n";
import { KNESSET_TEXT } from "@/lib/i18n/knesset";
import { pageText } from "@/lib/i18n/page-text";
import { comma } from "@/lib/i18n/page-text-client";
import { brokeRanks, byRole, castOf, couldVote, members, type Member, type PlenumVote } from "@/lib/knesset";
import { nameIn } from "@/lib/knesset-people";
import Person from "./Person";

/** One recorded vote: whether it passed and whose votes did it, then everyone who voted, for facing against. No script needed. `about` is a sentence on what the vote did, where the site has one. */
export default function VoteWidget({ vote: v, about, lang }: { vote: PlenumVote; about?: string; lang: Lang }) {
  const k = KNESSET_TEXT[lang], t = pageText(lang), n = (x: number) => x.toLocaleString(locale(lang)), day = v.at.slice(0, 10), house = members.filter((m) => couldVote(v, m));
  const groups = (["for", "against", "abstained", "present", "none"] as const)
    .map((c) => ({ c, label: k.table.cast[c], parties: ORDER.map((id) => ({ id, list: house.filter((m) => m.faction === id && (castOf(v, m.id) ?? "none") === c) })).filter((p) => p.list.length) }))
    .map((x) => ({ ...x, size: x.parties.reduce((s, p) => s + p.list.length, 0) })).filter((x) => x.size || x.c === "for" || x.c === "against");
  const name = (m: Member) => nameIn(m, lang).text, f = v.for.length, a = v.against.length, own = byRole(v, "for").coalition, motion = v.kind === "noConfidence", passed = motion ? f >= MAJORITY : f > a;
  const verdict = motion ? t(passed ? "It passed with {0} votes. It needed {1}." : "It failed with {0} votes. It needed {1}.", n(f), MAJORITY) : t(passed ? "It passed, {0} to {1}." : "It failed, {0} to {1}.", n(f), n(a));
  return (
    <article className="ew-vote">
      <h1 className="ew-h">{k.votes[v.id] ?? <bdi lang="he">{v.title}</bdi>}</h1>
      <p className="ew-when">{t("Knesset vote")}, <time dateTime={day}>{mediumDate(day, lang)}</time></p>
      <p className="ew-lead"><b>{verdict}</b> {about}</p>
      <div className="ew-sides">
        {groups.slice(0, 2).map((x) => (
          <section key={x.c} className={`ew-side ew-${x.c}`}>
            <h2><b>{n(x.size)}</b> {x.label}</h2>
            <div className="ew-crowd" aria-hidden="true">{x.parties.flatMap((p) => p.list.map((m) => <Person key={m.id} party={p.id} ring={brokeRanks(v, m)} title={`${name(m)}, ${factionName(p.id, lang)}`} />))}</div>
            <ul>{[...x.parties].sort((p, q) => q.list.length - p.list.length).map((p) => <li key={p.id}><Person party={p.id} /><span>{factionName(p.id, lang)}</span> <b>{n(p.list.length)}</b></li>)}</ul>
          </section>
        ))}
      </div>
      {!motion && own < f && <p className="ew-text">{t("Parties in the coalition cast {0} of the {1} votes for, and parties outside it cast {2}.", n(own), n(f), n(f - own))}</p>}
      {groups.slice(2).map((x) => (
        <section key={x.c} className="ew-rest">
          <h2><b>{n(x.size)}</b> {x.label}</h2>
          {x.c !== "none" && <p>{x.parties.map((p) => `${factionName(p.id, lang)} ${n(p.list.length)}`).join(comma(lang))}</p>}
        </section>
      ))}
      {house.some((m) => brokeRanks(v, m)) && <p className="ew-note">{t("Circled members voted against their own party.")}</p>}
      <details>
        <summary>{t("How each member voted")}</summary>
        {groups.filter((x) => x.size).map((x) => <div key={x.c} className="ew-names"><h3>{x.label}</h3>{x.parties.map((p) => <p key={p.id}><b>{factionName(p.id, lang)}:</b> {p.list.map(name).join(comma(lang))}</p>)}</div>)}
        <p className="ew-note">{k.broke.note}</p>
      </details>
    </article>
  );
}
