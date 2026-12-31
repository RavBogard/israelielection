import type { ReactNode } from "react";
import Link from "next/link";
import { mediumDate } from "@/lib/format";
import { OUTCOME_LABEL, OUTCOMES, type PartyNow as Now } from "@/lib/party-now";
import SourceList from "@/components/SourceList";
import { editionPath, type Lang } from "@/lib/i18n";
import { pageText } from "@/lib/i18n/page-text";
import { saidIn } from "@/lib/i18n/said";
import "./party-now.css";

const ROLE = { coalition: "In the coalition", support: "Supports from outside", abstained: "Neither side", opposition: "Opposition" } as const;

/** The top of a profile once a government is in office: standing, seats, offices, then the pledges and what became of them. */
export default function PartyNow({ now, name, lang = "en", origin }: { now: Now; name: string; lang?: Lang; /** When and how the party began. */ origin?: ReactNode }) {
  const t = pageText(lang);
  const counts = OUTCOMES.map((o) => ({ o, n: now.pledges.filter((p) => p.outcome === o).length })).filter((x) => x.n > 0);
  const inKnesset = now.seats > 0;
  return (
    <div className="pn" data-testid="party-now">
      <section className="pn-top" aria-labelledby="pn-role">
        <div>
          <h2 id="pn-role">{t(now.status)}</h2>
          <p className="pn-lead">{t(now.now)}</p>
          <SourceList lang={lang} list={now.sources} />
          {origin}
        </div>
        {inKnesset && (
          <dl className="pn-seats">
            <div><dt>{t("Won on October 27")}</dt><dd>{now.elected}</dd></div>
            {now.factions.length > 1
              ? now.factions.map((f) => <div key={f.id}><dt>{t("{0} now", t(f.name))}<small>{t(ROLE[f.role])}</small></dt><dd>{f.seats}</dd></div>)
              : <div><dt>{t("Seats now")}<small>{t(ROLE[now.factions[0].role])}</small></dt><dd>{now.seats}</dd></div>}
          </dl>
        )}
      </section>

      {now.posts.length > 0 && (
        <section aria-labelledby="pn-posts">
          <h2 id="pn-posts">{t("Offices it holds")}</h2>
          <dl className="pn-posts">{now.posts.map((p) => <div key={p.title}><dt>{t(p.title)}</dt><dd>{t(p.person)}</dd></div>)}</dl>
        </section>
      )}

      {now.pledges.length > 0 && (
        <section aria-labelledby="pn-pledges">
          <h2 id="pn-pledges">{t("What it promised, and what happened")}</h2>
          <p className="pn-count">{counts.map(({ o, n }) => <span key={o}><i className={`pn-mark ${o}`} aria-hidden="true" />{t(OUTCOME_LABEL[o])} <b>{n}</b></span>)}</p>
          <ul className="pn-pledges">
            {now.pledges.map((p) => (
              <li key={p.text}>
                <div>
                  <h3>{t(p.text)}</h3>
                  <p className="fig-src">{p.saidUrl ? <a href={p.saidUrl}>{saidIn(p.said, lang)}</a> : saidIn(p.said, lang)}</p>
                </div>
                <div>
                  <p className="pn-outcome"><i className={`pn-mark ${p.outcome}`} aria-hidden="true" />{t(p.label ?? OUTCOME_LABEL[p.outcome])}</p>
                  <p>{t(p.what)}</p>
                  <SourceList lang={lang} list={p.sources} />
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
      <p className="pn-checked">
        {t("Checked {0}. The outcomes are this site's reading of the sources beside them.", mediumDate(now.checked, lang))}{" "}
        <Link href={editionPath("/government", lang)!}>{t("The government")}</Link> · <Link href={editionPath("/opposition", lang)!}>{t("The opposition")}</Link>
      </p>
      <h2 className="pn-before">{t("Before the vote: {0}'s campaign profile", name)}</h2>
    </div>
  );
}
