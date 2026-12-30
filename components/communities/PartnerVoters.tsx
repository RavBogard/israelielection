import Link from "next/link";
import { SourceLink } from "@/components/SourceList";
import { mediumDate } from "@/lib/format";
import { editionPath, type Lang } from "@/lib/i18n";
import { pageDict, pageText } from "@/lib/i18n/page-text";
import { checked, partners, TOPICS } from "@/lib/partner-voters";
import { partnerTownStrings } from "./block-strings";
import ClauseLinks from "@/components/government/ClauseLinks";
import PartnerTowns from "./PartnerTowns";
import "./government-voters.css";

/** The outlet behind each position in the translated editions, where the English source line reads "Ynet, Sep 16, 2026; Jerusalem Post, Sep 24, 2026". */
const OUTLET: Record<string, string> = {
  "www.ynetnews.com": "Ynet", "www.jpost.com": "Jerusalem Post", "www.thejc.com": "The Jewish Chronicle", "www.timesofisrael.com": "Times of Israel",
  "en.idi.org.il": "Israel Democracy Institute party guide", "be-yahad.org.il": "B'Yachad website",
};
const DAY = /^([A-Z][a-z]{2}) (\d{1,2}), (\d{4})$/;
function Source({ s, lang }: { s: { name: string; url: string; date: string }; lang: Lang }) {
  if (lang === "en") return <><a href={s.url}>{s.name}</a>{!/\d{4}/.test(s.name) && s.date && `, ${s.date}`}</>;
  const iso = DAY.test(s.date) ? new Date(`${s.date} 12:00 UTC`).toISOString().slice(0, 10) : null;
  return <><SourceLink s={{ name: OUTLET[new URL(s.url).host] ?? s.name, url: s.url }} lang={lang} />, {iso ? mediumDate(iso, lang) : /[A-Za-z]/.test(s.date) ? pageText(lang)(s.date) : s.date}</>;
}

/** For each party the government rests on: whose towns back it, and what it asked for and got on three disputes. */
export default function PartnerVoters({ lang = "en" }: { lang?: Lang }) {
  const t = pageText(lang), to = (path: string) => editionPath(path, lang)!, dict = pageDict(lang, partnerTownStrings());
  return (
    <section className="gv" aria-labelledby="gv-h">
      <h2 id="gv-h">{t("Who each partner answers to")}</h2>
      <p className="gv-dek">{t("The five coalition parties and Ra'am: the kinds of towns where each is strongest, what it told voters, and what the agreements gave it.")}</p>
      {partners.map((p) => (
        <article key={p.id} className="gv-partner" id={`partner-${p.id}`}>
          <h3>{t(p.name)} <small>{t(p.inCoalition ? "{0} coalition seats" : "{0} seats, outside the coalition", p.seats)}</small></h3>
          <PartnerTowns id={p.id} name={t(p.name)} national={p.share} dict={dict} lang={lang} />
          <dl>
            {p.topics.map((x) => {
              const topic = TOPICS.find((y) => y.id === x.id)!;
              return (
                <div key={x.id}>
                  <dt><Link href={to(topic.href)}>{t(topic.name)}</Link></dt>
                  <dd><b>{t("Told voters")}</b> {t(x.asked ?? "We found no stated position.")} {x.source && <span className="fig-src"><Source s={x.source} lang={lang} /></span>}</dd>
                  <dd><b>{t(p.inCoalition ? "Got" : "Stands now")}</b> {t(x.got ?? (p.inCoalition ? "We found no clause for it in the agreements." : "It signed no agreement."))} {x.refs.length > 0 && <span className="fig-src"><ClauseLinks refs={x.refs} lang={lang} /></span>}</dd>
                </div>
              );
            })}
          </dl>
        </article>
      ))}
      <p className="fig-note">{t("The bars show how towns voted, which is not the same as how a community voted. Some settlements are also Haredi cities or Religious Zionist towns, so the groups overlap. Yesh Atid and B'Yachad ran as one list. Five of its twelve members now sit as Yesh Atid, six joined Yashar!, and Naftali Bennett is in opposition.")}</p>
      <p className="fig-src">{t("Town votes: Central Elections Committee file by locality, set against the certified result. Positions and agreements checked {0}.", mediumDate(checked, lang))} <Link href={to("/government/agreements")}>{t("Read the agreements clause by clause")}</Link>. <Link href={to("/results/voters")}>{t("How Israel voted in 2026")}</Link>.</p>
    </section>
  );
}
