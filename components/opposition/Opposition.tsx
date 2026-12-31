import Link from "next/link";
import SourceList from "@/components/SourceList";
import { KNESSET } from "@/lib/coalition";
import { mediumDate } from "@/lib/format";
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
            <h3><i className={`opp-sw ${c.id}`} aria-hidden="true" />{t(c.name)} <b>{campSeats(c)}</b></h3>
            <p className="opp-wants">{t(c.wants)}</p>
            <p>{t(c.text)}</p>
            <p className="opp-links">{campFactions(c).map((f, i) => <span key={f.id}>{i > 0 && comma(lang)}{f.partyId ? <Link href={editionPath(`/parties/${f.partyId}`, lang)!}>{t(f.name)}</Link> : t(f.name)}{campFactions(c).length > 1 && ` ${f.seats}`}</span>)}</p>
            <SourceList lang={lang} list={c.sources} />
          </li>
        ))}
      </ul>
      <figcaption className="fig-src">{t("Seats are the factions as they sit now, checked {0}.", mediumDate(o.checked, lang))} <i className="opp-sw gov" aria-hidden="true" /> {t("The remaining {0} belong to the coalition.", KNESSET - outside)}</figcaption>
    </figure>
  );
}

/** The opposition in short, on the parties page: each camp outside the government, how many seats it has and what it wants. */
export default function Opposition({ lang = "en" }: { lang?: Lang }) {
  const t = pageText(lang);
  return (
    <section id="opposition" className="opp" aria-labelledby="opposition-h">
      <h2 id="opposition-h" className="sec-h">{t("The opposition")}</h2>
      <p className="note">{t(o.standfirst)}</p>
      <Camps lang={lang} />
    </section>
  );
}
