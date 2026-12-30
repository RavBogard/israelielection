import PageHead from "../PageHead";
import { factionName } from "../gov-graphics/names";
import { paint } from "../gov-graphics/paint";
import PersonLink from "../knesset/PersonLink";
import MemberTable, { type Cell, type MemberGroup } from "../knesset/MemberTable";
import VoteBars from "../knesset/VoteBars";
import { longDate, mediumDate, shortDate } from "@/lib/format";
import { governmentInOffice as g, ROLES } from "@/lib/government-in-office";
import { editionPath, locale, type Lang } from "@/lib/i18n";
import { GOV_GRAPHICS } from "@/lib/i18n/gov-graphics";
import { KNESSET_TEXT } from "@/lib/i18n/knesset";
import { memberPath, nameIn } from "@/lib/knesset-people";
import { castOf, coalitionSitsOutNoConfidence, couldVote, FEED_URL, members, recordOf, sitting, votes, votesMeta, voteUrl, type Member } from "@/lib/knesset";
import "../article/article.css";
import "../gov-graphics/gov-graphics.css";
import "../knesset/knesset.css";

/** The 120 members, who carried each vote, who voted against their own party, and every member's recorded votes. */
export default function ParliamentPage({ lang }: { lang: Lang }) {
  const t = KNESSET_TEXT[lang], n = (x: number) => x.toLocaleString(locale(lang));
  const nameOf = (m: Member) => nameIn(m, lang).text;
  const titleOf = (id: number, official: string) => t.votes[id] ?? official;
  const since = longDate(votesMeta.since, lang);
  const list = new Intl.ListFormat(locale(lang), { type: "conjunction" });
  const rebels = members.map((m) => recordOf(m)).filter((r) => r.broke.length > 0);

  const groups: MemberGroup[] = ROLES.flatMap((role) => g.factions.filter((f) => f.role === role).sort((a, b) => b.seats - a.seats).map((f) => {
    const rows = sitting.filter((m) => m.faction === f.id).map((m) => {
      const r = recordOf(m);
      const cells = votes.map((v): Cell => castOf(v, m.id) ?? (!couldVote(v, m) && m.from >= v.at.slice(0, 10) ? "notYet" : "none"));
      return { id: m.id, name: nameOf(m), href: editionPath(memberPath(m), lang)!, latin: nameIn(m, lang).lang === "en", alt: `${m.name} ${m.he}`, cells, broke: r.broke.map((v) => votes.indexOf(v)), recorded: r.possible ? t.table.recorded(n(r.recorded), n(r.possible)) : null, note: m.from > votesMeta.since ? t.table.joined(shortDate(m.from, lang)) : null };
    });
    const left = members.filter((m) => m.to && m.faction === f.id).map(nameOf);
    // The search page links each elected list to #list-<id>; a list that has split points at the part that kept most of its members.
    const anchors = [`list-${f.id}`, ...(f.id === "yesh-atid" ? ["list-byachad"] : [])];
    return { id: f.id, anchors, name: factionName(f.id, lang), role, fill: paint(f), roleLabel: GOV_GRAPHICS[lang].roles[role], count: n(rows.length), rows, left: left.length ? `${t.table.left}: ${list.format(left)}` : null };
  }));

  return (
    <div className="wrap article-page kn" data-testid="parliament-page">
      <PageHead title={t.title} standfirst={t.standfirst(since)} />
      <VoteBars lang={lang} />

      <section aria-labelledby="kn-counted">
        <h2 id="kn-counted">{t.counted.title}</h2>
        <ul className="kn-gaps">{t.counted.items(n(votes.length), since).map((x) => <li key={x}>{x}</li>)}</ul>
      </section>

      <section aria-labelledby="kn-broke">
        <h2 id="kn-broke">{rebels.length ? t.broke.title(n(rebels.length)) : t.broke.none}</h2>
        {rebels.length > 0 && (
          <ul className="kn-rebels">
            {rebels.map(({ member: m, broke }) => {
              const party = factionName(m.faction, lang), last = broke[broke.length - 1];
              const after = votes.slice(votes.indexOf(last) + 1).filter((v) => couldVote(v, m)), cast = after.filter((v) => castOf(v, m.id)).length;
              return (
                <li key={m.id}>
                  <h3><PersonLink person={m} member={m} lang={lang} /> <span>{party}</span></h3>
                  <ul>{broke.map((v) => <li key={v.id}><b>{titleOf(v.id, v.title)}</b>, {shortDate(v.at.slice(0, 10), lang)}. {t.broke.voted[castOf(v, m.id) === "for" ? "for" : "against"](party)}.</li>)}</ul>
                  {after.length > 0 && <p>{cast ? t.broke.since(n(cast), n(after.length)) : t.broke.silent(n(after.length))}.</p>}
                </li>
              );
            })}
          </ul>
        )}
        <p className="fig-note">{t.broke.note}</p>
      </section>

      <section aria-labelledby="kn-all">
        <h2 id="kn-all">{t.table.title}</h2>
        <p className="kn-lead">{t.table.lead}</p>
        {coalitionSitsOutNoConfidence() && <p className="kn-blanks">{t.table.blanks}</p>}
        <MemberTable groups={groups} columns={votes.map((v, i) => ({ n: n(i + 1), title: titleOf(v.id, v.title) }))} shown={Array.from({ length: 121 }, (_, i) => t.table.count(n(i)))}
          t={{ search: t.table.search, party: t.table.party, all: t.table.all, onlyBroke: t.table.onlyBroke, member: t.table.member, empty: t.table.empty, cast: t.table.cast, brokeKey: t.table.brokeKey }} />
        <h3 id="kn-votes">{t.table.list}</h3>
        <ol className="kn-votes">
          {votes.map((v, i) => {
            const cast = v.for.length + v.against.length + v.abstained.length + v.present.length;
            return (
              <li key={v.id} id={`vote-${n(i + 1)}`}>
                <span className="kn-n">{n(i + 1)}</span>
                <div>
                  <p><b>{t.votes[v.id] ?? <bdi lang="he">{v.title}</bdi>}</b></p>
                  <p className="kn-vote-meta">{mediumDate(v.at.slice(0, 10), lang)}. {t.table.cast.for} {n(v.for.length)}, {t.table.cast.against} {n(v.against.length)}{v.abstained.length > 0 && <>, {t.table.cast.abstained} {n(v.abstained.length)}</>}{v.present.length > 0 && <>, {t.table.cast.present} {n(v.present.length)}</>}. {t.table.cast.none}: {n(120 - cast)}. <a href={voteUrl(v.id)}>{t.source}</a></p>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <section aria-labelledby="kn-gaps">
        <h2 id="kn-gaps">{t.gaps.title}</h2>
        <ul className="kn-gaps">{t.gaps.items(n(votesMeta.detailVotes), since).map((x) => <li key={x}>{x}</li>)}</ul>
        <p className="kn-official">{t.official}</p>
        <p className="fig-src"><a href={FEED_URL}>{t.source}</a>. {t.checked(mediumDate(votesMeta.checked, lang))}</p>
      </section>
    </div>
  );
}
