import Link from "next/link";
import PageHead from "../PageHead";
import { factionName } from "../gov-graphics/names";
import { paint } from "../gov-graphics/paint";
import { Mark } from "../knesset/MemberTable";
import PersonLink from "../knesset/PersonLink";
import { mediumDate, shortDate } from "@/lib/format";
import { governmentInOffice as g } from "@/lib/government-in-office";
import { editionPath, locale, type Lang } from "@/lib/i18n";
import { GOV_GRAPHICS } from "@/lib/i18n/gov-graphics";
import { KNESSET_TEXT } from "@/lib/i18n/knesset";
import { HOUSE_WORDS, SEAT_WORDS } from "@/lib/i18n/knesset-posts";
import { pageText } from "@/lib/i18n/page-text";
import { castOf, coalitionSitsOutNoConfidence, couldVote, FEED_URL, members, OPENED, partyLine, recordOf, sitting, votes, votesMeta, type Member } from "@/lib/knesset";
import { committeesOf, nameIn, officesOf } from "@/lib/knesset-people";
import { posts } from "@/lib/knesset-posts";
import "../article/article.css";
import "../gov-graphics/gov-graphics.css";
import "../knesset/knesset.css";
import "../knesset/member.css";

const noMinisterSits = !posts.seats.some((s) => posts.offices.some((o) => o.person === s.member));

/** One member: party, offices, committee seats, and every recorded vote beside their party's. */
export default function MemberPage({ member: m, lang }: { member: Member; lang: Lang }) {
  const t = pageText(lang), k = KNESSET_TEXT[lang], n = (x: number) => x.toLocaleString(locale(lang)), href = (p: string) => editionPath(p, lang)!;
  const name = nameIn(m, lang), faction = g.factions.find((f) => f.id === m.faction)!, party = factionName(m.faction, lang);
  const offices = officesOf(m.id, lang), house = posts.house.filter((h) => h.member === m.id), committees = committeesOf(m.id, lang);
  const record = recordOf(m), possible = votes.filter((v) => couldVote(v, m)).reverse();
  const before = m.replaced ? members.find((x) => x.id === m.replaced) : undefined, after = members.find((x) => x.replaced === m.id);
  const others = sitting.filter((x) => x.faction === m.faction && x.id !== m.id);
  const other = lang === "he" ? { text: m.name, lang: "en" } : m.name !== m.he ? { text: m.he, lang: "he" } : null;
  const since = mediumDate(votesMeta.since, lang);
  return (
    <div className="wrap article-page kn mp" data-testid="member-page">
      <PageHead title={<bdi lang={name.lang}>{name.text}</bdi>}
        standfirst={possible.length === 0 ? t("No vote has been held during this term in the seat.")
          : <>{t("A vote is recorded in {0} of {1} since the government took office on {2}.", n(record.recorded), n(record.possible), since)} {record.broke.length ? t("Votes against the party's line: {0}.", n(record.broke.length)) : t("None went against the party's line.")}</>}>
        {other && <p className="mp-other"><bdi lang={other.lang}>{other.text}</bdi></p>}
      </PageHead>

      <dl className="mp-facts">
        <div><dt>{k.table.party}</dt><dd><span className={`gg-sw pstroke gg-${faction.role}`} style={paint(faction)} aria-hidden="true" /> {faction.partyId === faction.id ? <Link href={href(`/parties/${faction.id}`)}>{party}</Link> : party}<small>{GOV_GRAPHICS[lang].roles[faction.role]}</small></dd></div>
        {offices.length > 0 && <div><dt>{t("In the government")}</dt><dd><ul>{offices.map((o) => <li key={o.key}><bdi lang={o.text.lang}>{o.text.text}</bdi>{o.kind && <small>{o.kind}</small>}</li>)}</ul></dd></div>}
        {house.length > 0 && <div><dt>{t("In the Knesset")}</dt><dd><ul>{house.map((h) => <li key={h.role}>{t(HOUSE_WORDS[h.role])}<small>{t("Since {0}", mediumDate(h.from, lang))}</small></li>)}</ul></dd></div>}
        <div><dt>{t("The seat")}</dt><dd>
          {m.to ? t("Given up on {0}", mediumDate(m.to, lang)) : m.from === OPENED ? t("Held since this Knesset opened on {0}", mediumDate(m.from, lang)) : t("Held since {0}", mediumDate(m.from, lang))}
          {before && <small>{t("Previous holder:")} <PersonLink person={before} member={before} lang={lang} /></small>}
          {after && <small>{t("Next holder:")} <PersonLink person={after} member={after} lang={lang} /></small>}
          {m.to && offices.length > 0 && <small>{t("Still in the government")}</small>}
        </dd></div>
      </dl>

      {!m.to && (
        <section aria-labelledby="mp-committees">
          <h2 id="mp-committees">{t("Committee seats")}</h2>
          {committees.length > 0
            ? <ul className="mp-committees">{committees.map((c) => <li key={c.committee}><bdi lang={c.name.lang}>{c.name.text}</bdi><small className={c.role === "chair" ? "chair" : undefined}>{t(SEAT_WORDS[c.role])}</small></li>)}</ul>
            : <p>{t("None listed.")}{offices.length > 0 && noMinisterSits && <> {t("No minister or deputy minister holds one now.")}</>}</p>}
        </section>
      )}

      {possible.length > 0 && (
        <section aria-labelledby="mp-votes">
          <h2 id="mp-votes">{t("Every vote, beside the party's")}</h2>
          <table className="mp-votes">
            <thead><tr><th scope="col">{t("The vote")}</th><th scope="col">{t("This member")}</th><th scope="col">{t("Most of the party")}</th></tr></thead>
            <tbody>
              {possible.map((v) => {
                const cast = castOf(v, m.id) ?? "none", line = partyLine(v, m.faction), broke = record.broke.includes(v);
                return (
                  <tr key={v.id} className={broke ? "kn-hl" : undefined}>
                    <th scope="row"><Link href={`${href("/parliament")}#vote-${n(votes.indexOf(v) + 1)}`} prefetch={false}>{k.votes[v.id] ?? <bdi lang="he">{v.title}</bdi>}</Link><small>{shortDate(v.at.slice(0, 10), lang)}</small></th>
                    <td><Mark cell={cast} /> {k.table.cast[cast]}{broke && <small>{k.table.brokeKey}</small>}</td>
                    <td>{line ? <><Mark cell={line} /> {k.table.cast[line]}</> : t("No party line")}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {faction.role === "coalition" && possible.some((v) => v.kind === "noConfidence") && coalitionSitsOutNoConfidence() && <p className="fig-note">{t("The coalition's members cast no votes on no-confidence motions, which fail unless 61 members back them.")}</p>}
          <p className="fig-note">{k.broke.note} <Link href={`${href("/parliament")}#kn-counted`}>{k.counted.title}</Link></p>
        </section>
      )}

      {others.length > 0 && (
        <section aria-labelledby="mp-others">
          <h2 id="mp-others">{t("Others in {0}", party)}</h2>
          <ul className="mp-others">{others.map((x) => <li key={x.id}><PersonLink person={x} member={x} lang={lang} /></li>)}</ul>
          <p><Link href={href("/parliament")}>{t("All 120 members and their votes")}</Link></p>
        </section>
      )}
      <p className="fig-src mp-src"><a href={`${FEED_URL}KNS_PersonToPosition?$filter=PersonID%20eq%20${m.id}`}>{k.source}</a>. {k.checked(mediumDate(posts.checked, lang))}. {t("This page covers the current Knesset only.")}</p>
    </div>
  );
}
