import Link from "next/link";
import PageHead from "@/components/PageHead";
import SourceList from "@/components/SourceList";
import { KNESSET, MAJORITY } from "@/lib/coalition";
import { mediumDate, shortDate } from "@/lib/format";
import { editionPath, type Lang } from "@/lib/i18n";
import { pageText } from "@/lib/i18n/page-text";
import { comma } from "@/lib/i18n/page-text-client";
import { campFactions, campSeats, opposition as o } from "@/lib/party-now";
import "./opposition.css";

const pct = (n: number) => `${(n / KNESSET) * 100}%`;

/** The 120 seats: the camps outside the government in order, then the coalition as one block. */
function Camps({ lang }: { lang: Lang }) {
  const t = pageText(lang);
  const outside = o.camps.reduce((n, c) => n + campSeats(c), 0);
  return (
    <figure className="opp-fig" data-testid="opp-camps">
      <div className="opp-bar" role="img" aria-label={t("{0} of {1} seats are outside the government: {2}. The coalition has {3}.", outside, KNESSET, o.camps.map((c) => `${t(c.name)} ${campSeats(c)}`).join(comma(lang)), KNESSET - outside)}>
        {o.camps.map((c) => <span key={c.id} className={`opp-part ${c.id}`} style={{ inlineSize: pct(campSeats(c)) }}>{campSeats(c) > 3 && <b>{campSeats(c)}</b>}</span>)}
        <span className="opp-part gov" style={{ inlineSize: pct(KNESSET - outside) }}><b>{KNESSET - outside}</b></span>
      </div>
      <ul className="opp-camps">
        {o.camps.map((c) => (
          <li key={c.id}>
            <h2><i className={`opp-sw ${c.id}`} aria-hidden="true" />{t(c.name)} <b>{campSeats(c)}</b></h2>
            <p className="opp-wants">{t(c.wants)}</p>
            <p>{t(c.text)}</p>
            <p className="opp-links">{campFactions(c).map((f, i) => <span key={f.id}>{i > 0 && comma(lang)}{f.partyId ? <Link href={editionPath(`/parties/${f.partyId}`, lang)!}>{t(f.name)}</Link> : t(f.name)}{campFactions(c).length > 1 && ` ${f.seats}`}</span>)}</p>
            <SourceList lang={lang} list={c.sources} />
          </li>
        ))}
      </ul>
      <figcaption className="fig-src">{t("Seats as the factions sit now.")} <i className="opp-sw gov" aria-hidden="true" /> {t("The remaining {0} belong to the coalition.", KNESSET - outside)}</figcaption>
    </figure>
  );
}

/** What each camp did on the four votes that decided who governs. */
function Votes({ lang }: { lang: Lang }) {
  const t = pageText(lang);
  return (
    <section aria-labelledby="opp-votes">
      <h2 id="opp-votes">{t("How each camp voted")}</h2>
      <p className="opp-lead">{t("Only Netanyahu's bloc has been on the same side every time.")}</p>
      <div className="opp-scroll" tabIndex={0} role="region" aria-labelledby="opp-votes">
        <table>
          <thead><tr><th scope="col">{t("Vote")}</th>{o.camps.map((c) => <th scope="col" key={c.id}>{t(c.name)}</th>)}</tr></thead>
          <tbody>
            {o.votes.map((v) => (
              <tr key={v.id}>
                <th scope="row"><small>{shortDate(v.date, lang)}</small>{t(v.title)}<small>{t(v.result)}</small></th>
                {o.camps.map((c) => <td key={c.id} className={v.cells[c.id][0]}><small>{t(c.name)}</small>{t(v.cells[c.id][1])}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="opp-key"><span><i className="with" aria-hidden="true" />{t("Helped Netanyahu's side")}</span><span><i className="against" aria-hidden="true" />{t("Helped Eisenkot's side")}</span><span><i className="neither" aria-hidden="true" />{t("Neither")}</span></p>
      <p className="fig-src">{o.votes.filter((v) => v.note).map((v) => `${shortDate(v.date, lang)}: ${t(v.note!)}`).join(" ")}</p>
      <SourceList lang={lang} list={o.votes.map((v) => v.source)} />
    </section>
  );
}

function Arithmetic({ lang }: { lang: Lang }) {
  const t = pageText(lang);
  const total = o.math.parts.reduce((n, p) => n + p.seats, 0);
  return (
    <section aria-labelledby="opp-math">
      <h2 id="opp-math">{t("Why it cannot simply take over")}</h2>
      <div className="opp-bar opp-need" role="img" aria-label={t("{0}: {1} together, {2} short of {3}.", o.math.parts.map((p) => `${t(p.label)} ${p.seats}`).join(comma(lang)), total, MAJORITY - total, MAJORITY)}>
        {o.math.parts.map((p, i) => <span key={p.label} className={`opp-part m${i}`} style={{ inlineSize: pct(p.seats) }}>{p.seats > 3 && <b>{p.seats}</b>}</span>)}
        <span className="opp-part gap" style={{ inlineSize: pct(MAJORITY - total) }}><b>{MAJORITY - total}</b></span>
        <i className="opp-maj" style={{ insetInlineStart: pct(MAJORITY) }}><span>{MAJORITY}</span></i>
      </div>
      <ul className="opp-legend">
        {o.math.parts.map((p, i) => <li key={p.label}><i className={`opp-sw m${i}`} aria-hidden="true" />{t(p.label)} <b>{p.seats}</b></li>)}
        <li><i className="opp-sw gap" aria-hidden="true" />{t("Missing")} <b>{MAJORITY - total}</b></li>
      </ul>
      <p>{t(o.math.text)}</p>
      <p>{t("Bringing the government down is easier than replacing it.")} <Link href={editionPath("/government/how-it-could-end", lang)!}>{t("Each way it could end")}</Link></p>
      <SourceList lang={lang} list={o.math.sources} />
    </section>
  );
}

/** The opposition: its camps, how they voted, the arithmetic of replacing the government, and what divides them. */
export default function OppositionPage({ lang = "en" }: { lang?: Lang }) {
  const t = pageText(lang);
  return (
    <div className="wrap opp">
      <PageHead title={t("The opposition")} standfirst={t(o.standfirst)} />
      <Camps lang={lang} />
      <Votes lang={lang} />
      <Arithmetic lang={lang} />
      <section aria-labelledby="opp-rifts">
        <h2 id="opp-rifts">{t("What divides them")}</h2>
        <ul className="opp-rifts">
          {o.rifts.map((r) => <li key={r.id}><h3>{t(r.title)}</h3><p className="opp-wants">{t(r.between)}</p><p>{t(r.text)}</p><SourceList lang={lang} list={r.sources} /></li>)}
        </ul>
      </section>
      <section aria-labelledby="opp-posts">
        <h2 id="opp-posts">{t("What power it has in the Knesset")}</h2>
        <p>{t(o.posts.text)}</p>
        <SourceList lang={lang} list={o.posts.sources} />
      </section>
      <p className="opp-checked">{t("Checked {0}. This page gives no odds on whether the opposition will succeed.", mediumDate(o.checked, lang))}</p>
    </div>
  );
}
