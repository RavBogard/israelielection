import Link from "next/link";
import { MAJORITY } from "@/lib/coalition";
import SourceList, { SourceItems } from "@/components/SourceList";
import { mediumDate } from "@/lib/format";
import { israelDate } from "@/lib/home-since";
import { governmentInOffice as g, ROLES, seatsOf, shortOfMajority, stepState, type Role } from "@/lib/government-in-office";
import { editionPath, type Lang } from "@/lib/i18n";
import { pageText } from "@/lib/i18n/page-text";
import { comma } from "@/lib/i18n/page-text-client";
import "./government-in-office.css";

const TOTAL = 120;
const ROLE: Record<Role, string> = { coalition: "In the coalition", support: "Outside support", abstained: "Abstained", opposition: "Opposition" };
const STATE = { done: "Done", missed: "Deadline missed", ahead: "Ahead", passed: "Date passed, not yet checked" } as const;
const BASIS = { law: "Set by law", agreement: "Coalition agreement", reported: "Press reports" } as const;

/** The house as 120 seats on one line, in the order that answers the question: coalition, outside support, abstainers, opposition. */
function House({ lang }: { lang: Lang }) {
  const t = pageText(lang);
  const summary = ROLES.map((r) => `${t(ROLE[r])} ${seatsOf(r)}`).join(comma(lang));
  return (
    <figure className="gio-house" data-testid="gio-house">
      <div className="gio-bar" role="img" aria-label={t("The Knesset's 120 seats: {0}. A majority is {1}.", summary, MAJORITY)}>
        {ROLES.map((r) => <span key={r} className={`gio-part ${r}`} style={{ inlineSize: `${(seatsOf(r) / TOTAL) * 100}%` }}><b>{seatsOf(r)}</b></span>)}
        <i className="gio-maj" style={{ insetInlineStart: `${(MAJORITY / TOTAL) * 100}%` }}><span>{MAJORITY}</span></i>
      </div>
      <ul className="gio-key">{ROLES.map((r) => <li key={r}><span className={`gio-sw ${r}`} aria-hidden="true" />{t(ROLE[r])} <b>{seatsOf(r)}</b></li>)}</ul>
      <figcaption>
        {t("The coalition is {0} seats short of {1}. It won its confidence vote {2} to {3}, with {4} abstaining and {5} absent.", shortOfMajority(), MAJORITY, g.vote.for, g.vote.against, g.vote.abstained, g.vote.absent)} {t(g.vote.note)} {t("Seats are the factions as they sit now, after B'Yachad and Religious Zionism–Zehut split.")}
      </figcaption>
      <SourceList list={[g.vote.source]} lang={lang} />
    </figure>
  );
}

/** The government in office: who is in it, what its agreements promise, where it strains, and how it could end. */
export default function GovernmentInOffice({ now, lang = "en" }: { now: number; lang?: Lang }) {
  const t = pageText(lang);
  const today = israelDate(now);
  return (
    <div className="gio" data-testid="government-in-office">
      <House lang={lang} />

      <section aria-labelledby="gio-end">
        <h2 id="gio-end">{t("How it could end")}</h2>
        <p className="gio-lead">{t("These are the main routes. A partner leaving does not end the government by itself.")} <Link href={editionPath("/government/how-it-could-end", lang)!}>{t("Try the votes and see what follows each")}</Link></p>
        <ul className="gio-exits">
          {g.exits.map((e) => <li key={e.id}><h3>{t(e.title)}</h3><p className="gio-need">{t(e.need)}</p><p>{t(e.text)}</p><SourceList list={e.sources} lang={lang} /></li>)}
        </ul>
      </section>

      <section aria-labelledby="gio-dates">
        <h2 id="gio-dates">{t("The dates to watch")}</h2>
        <ol className="gio-dates">
          {g.dates.map((d) => {
            const state = stepState(d, today);
            return (
              <li key={d.date + d.title} className={state}>
                <time dateTime={d.date}>{d.approx ? t("About {0}", mediumDate(d.date, lang)) : mediumDate(d.date, lang)}</time>
                <div><h3>{t(d.title)}</h3><p>{t(d.text)}</p><p className="gio-tags"><b>{t(STATE[state])}</b> · {t(BASIS[d.basis])} · <SourceItems list={[d.source]} lang={lang} /></p></div>
              </li>
            );
          })}
        </ol>
      </section>

      <section aria-labelledby="gio-tensions">
        <h2 id="gio-tensions">{t("Where it strains")}</h2>
        <ul className="gio-tensions">
          {g.tensions.map((x) => <li key={x.id}><h3>{t(x.title)}</h3><p className="gio-need">{t(x.between)}</p><p>{t(x.text)}</p><SourceList list={x.sources} lang={lang} /></li>)}
        </ul>
      </section>

      <section aria-labelledby="gio-who">
        <h2 id="gio-who">{t("Who is in and who is out")}</h2>
        <div className="gio-scroll" tabIndex={0} role="region" aria-labelledby="gio-who">
          <table>
            <thead><tr><th scope="col">{t("Faction")}</th><th scope="col">{t("Seats")}</th><th scope="col">{t("Led by")}</th><th scope="col">{t("Where it stands")}</th></tr></thead>
            {ROLES.map((r) => (
              <tbody key={r}>
                <tr className="gio-group"><th scope="rowgroup" colSpan={4}>{t(ROLE[r])} · {seatsOf(r)}</th></tr>
                {g.factions.filter((f) => f.role === r).map((f) => (
                  <tr key={f.id}><th scope="row">{f.partyId === f.id ? <Link href={editionPath(`/parties/${f.id}`, lang)!}>{t(f.name)}</Link> : t(f.name)}</th><td className="n">{f.seats}</td><td>{t(f.leader)}</td><td>{t(f.note)}</td></tr>
                ))}
              </tbody>
            ))}
          </table>
        </div>
        <SourceList list={g.factionsSources} lang={lang} />
      </section>

      <section aria-labelledby="gio-promises">
        <h2 id="gio-promises">{t("What the coalition agreements promise")}</h2>
        <p className="gio-lead">{t("Each partner signed its own agreement with Eisenkot's party. These are commitments between parties, not laws, and the spending in them still needs a budget.")} <Link href={editionPath("/government/agreements", lang)!}>{t("Read them clause by clause, and see which promises have been kept")}</Link></p>
        <dl className="gio-promises">
          {g.promises.map((p) => <div key={p.topic}><dt>{t(p.topic)}</dt><dd>{t(p.text)} <span className="fig-src"><SourceItems list={[p.source]} lang={lang} /></span></dd></div>)}
        </dl>
      </section>
      <p className="gio-checked">{t("Checked {0}. This page gives no odds on how long the government will last.", mediumDate(g.checked, lang))}</p>
    </div>
  );
}
