import { factionName } from "@/components/gov-graphics/names";
import { byRole, contested, memberById, neededOutside } from "@/lib/knesset";
import { governmentInOffice as g, ROLES, type Role } from "@/lib/government-in-office";
import { shortDate } from "@/lib/format";
import { locale, type Lang } from "@/lib/i18n";
import { GOV_GRAPHICS } from "@/lib/i18n/gov-graphics";
import { KNESSET_TEXT } from "@/lib/i18n/knesset";

/** Whose votes carried each contested item: the "for" side split by role, over the votes against, on one scale. */
export default function VoteBars({ lang }: { lang: Lang }) {
  const t = KNESSET_TEXT[lang], roles = GOV_GRAPHICS[lang].roles, n = (x: number) => x.toLocaleString(locale(lang));
  const list = contested(), needed = neededOutside();
  const max = Math.max(...list.flatMap((v) => [v.for.length, v.against.length]));
  const rows = list.map((v) => ({ v, split: byRole(v, "for") }));
  const inUse = ROLES.filter((r) => rows.some((x) => x.split[r] > 0));
  // Outside the coalition the key names the factions that voted for, not their role: the Joint List abstained once and has voted for since.
  const who = (r: Role) => g.factions.filter((f) => f.role === r && list.some((v) => v.for.some((id) => memberById(id)?.faction === f.id))).map((f) => factionName(f.id, lang));
  const label = (r: Role) => (r === "coalition" ? roles[r] : new Intl.ListFormat(locale(lang), { type: "conjunction" }).format(who(r)));
  return (
    <section aria-labelledby="kn-rest" className="kn-rest">
      <h2 id="kn-rest">{needed.length ? t.rest.title(n(needed.length), n(list.length)) : t.rest.none}</h2>
      <p className="kn-lead">{t.rest.text}</p>
      <ul className="fig-key">
        {inUse.map((r) => <li key={r}><span className={`gg-sw kn-r-${r}`} aria-hidden="true" />{label(r)}</li>)}
        <li><span className="gg-sw gg-opposition" aria-hidden="true" />{t.rest.against}</li>
      </ul>
      <ol className="kn-bars">
        {rows.map(({ v, split }) => (
          <li key={v.id}>
            <p className="kn-bar-h"><b>{t.votes[v.id] ?? <bdi lang="he">{v.title}</bdi>}</b> <time dateTime={v.at.slice(0, 10)}>{shortDate(v.at.slice(0, 10), lang)}</time></p>
            <div className="kn-bar-row"><span>{t.rest.for}</span>
              <span className="kn-bar" role="img" aria-label={`${t.rest.for} ${n(v.for.length)}: ${inUse.filter((r) => split[r]).map((r) => `${label(r)} ${n(split[r])}`).join(", ")}`}>
                {inUse.filter((r) => split[r]).map((r) => <i key={r} className={`kn-r-${r}`} style={{ inlineSize: `${(split[r] / max) * 100}%` }} title={`${label(r)}: ${n(split[r])}`}>{split[r] >= 5 && n(split[r])}</i>)}
              </span><b>{n(v.for.length)}</b></div>
            <div className="kn-bar-row"><span>{t.rest.against}</span>
              <span className="kn-bar" aria-hidden="true"><i className="kn-r-against" style={{ inlineSize: `${(v.against.length / max) * 100}%` }} /></span><b>{n(v.against.length)}</b></div>
          </li>
        ))}
      </ol>
      <p className="fig-note">{t.rest.note}</p>
    </section>
  );
}
