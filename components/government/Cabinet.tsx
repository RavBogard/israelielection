import { Fragment } from "react";
import Link from "next/link";
import { factionName } from "@/components/gov-graphics/names";
import { promises, promiseState } from "@/lib/coalition-agreements";
import { mediumDate } from "@/lib/format";
import { editionPath, type Lang } from "@/lib/i18n";
import { ministryName, OFFICE_WORDS } from "@/lib/i18n/knesset-posts";
import { KNESSET_TEXT } from "@/lib/i18n/knesset";
import { pageText } from "@/lib/i18n/page-text";
import { FEED_URL } from "@/lib/knesset";
import { cabinet, deputyIds, ministerIds, personOf, type Minister } from "@/lib/knesset-people";
import { posts } from "@/lib/knesset-posts";
import PersonLink from "../knesset/PersonLink";
import "./cabinet.css";

/** Every ministry, who runs it, their deputies, and the dated promises that fall to it and are still open. */
export default function Cabinet({ lang, today }: { lang: Lang; today: string }) {
  const t = pageText(lang);
  const ministers = [...ministerIds()], outside = ministers.filter((id) => { const m = personOf(id).member; return !m || m.to; }).length;
  const Person = ({ p, title }: { p: Minister; title?: string }) => (
    <li>
      <b><PersonLink person={p} member={p.member} lang={lang} /></b>
      <small>{[title, p.faction && factionName(p.faction, lang), (!p.member || p.member.to) && t("Not a Knesset member")].filter(Boolean).join(" · ")}</small>
    </li>
  );
  return (
    <section aria-labelledby="cabinet" data-testid="cabinet">
      <h2 id="cabinet">{t("The cabinet, ministry by ministry")}</h2>
      <p className="gio-lead">{t("{0} ministers, counting the prime minister, and {1} deputy ministers.", ministers.length, deputyIds().size)}{outside > 0 && <> {t("{0} of the ministers are not Knesset members. The law lets a minister give up the seat to the next person on the party's list and stay in the cabinet.", outside)}</>}</p>
      <table className="cab">
        <thead><tr><th scope="col">{t("Ministry")}</th><th scope="col">{t("Minister")}</th><th scope="col">{t("Deputy minister")}</th></tr></thead>
        <tbody>
          {cabinet().map((row) => {
            const name = ministryName(row.id, lang);
            const due = promises.filter((p) => p.ministry === row.id && ["none", "begun", "partly"].includes(promiseState(p, today)));
            return (
              <Fragment key={row.id}>
              <tr>
                <th scope="row"><bdi lang={name.lang}>{name.text}</bdi></th>
                <td><ul>{row.ministers.map(({ person, role }) => <Person key={person.id} p={person} title={OFFICE_WORDS[role] && t(OFFICE_WORDS[role])} />)}</ul></td>
                <td className={row.deputies.length ? undefined : "none"} data-label={t("Deputy minister")}><ul>{row.deputies.map((p) => <Person key={p.id} p={p} />)}</ul></td>
              </tr>
              {due.length > 0 && <tr className="cab-due"><td colSpan={3}><ul>{due.map((p) => <li key={p.id}><span>{t("Due by {0}:", mediumDate(p.date, lang))}</span> <Link href={`${editionPath("/government/agreements", lang)}#p-${p.id}`}>{t(p.title)}</Link></li>)}</ul></td></tr>}
              </Fragment>
            );
          })}
        </tbody>
      </table>
      <p className="fig-note">{t("A promise is listed with a ministry when the coalition agreement names that ministry, or when the subject is plainly its own. The others fall to the whole cabinet.")} <Link href={editionPath("/government/agreements", lang)!}>{t("All the dated promises")}</Link></p>
      <p className="fig-src"><a href={`${FEED_URL}KNS_PersonToPosition?$filter=GovernmentNum%20eq%20${posts.government}`}>{KNESSET_TEXT[lang].source}</a>. {KNESSET_TEXT[lang].checked(mediumDate(posts.checked, lang))}</p>
    </section>
  );
}
