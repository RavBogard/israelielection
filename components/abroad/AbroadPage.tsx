import Link from "next/link";
import PageHead from "@/components/PageHead";
import { SourceItems } from "@/components/SourceList";
import ClauseLinks from "@/components/government/ClauseLinks";
import data from "@/data/abroad.json";
import type { Ref } from "@/lib/coalition-agreements";
import { mediumDate } from "@/lib/format";
import { editionPath, type Lang } from "@/lib/i18n";
import { pageText } from "@/lib/i18n/page-text";
import "./abroad.css";

/** /abroad: what the government means for Jews and Israelis outside Israel, subject by subject. Words in data/abroad.json. */
export default function AbroadPage({ lang = "en" }: { lang?: Lang }) {
  const t = pageText(lang), link = (p: string) => editionPath(p, lang)!;
  const topics = (id: string) => data.topics.filter((x) => x.status === id);
  return (
    <div className="wrap ab">
      <PageHead title={t("If you live abroad")} standfirst={t(data.standfirst)} />
      <figure className="ab-glance" data-testid="abroad-glance">
        <dl>
          {data.statuses.map((s) => (
            <div key={s.id}>
              <dt><i className={`ab-sw ${s.id}`} aria-hidden="true" />{t(s.name)}</dt>
              {topics(s.id).map((x) => <dd key={x.id}><a href={`#${x.id}`} className={s.id}>{t(x.title)}</a></dd>)}
            </div>
          ))}
        </dl>
        <figcaption className="fig-src">{t("\"Frozen\" means the coalition agreements let nothing change without the written consent of both Yashar! and United Torah Judaism.")}</figcaption>
      </figure>
      {data.statuses.flatMap((s) => topics(s.id).map((x) => (
        <section key={x.id} aria-labelledby={x.id}>
          <h2 id={x.id}>{t(x.title)}</h2>
          <p className="ab-status"><i className={`ab-sw ${s.id}`} aria-hidden="true" />{t(s.name)}</p>
          <dl>
            <div><dt>{t("The situation now")}</dt><dd>{t(x.now)}</dd></div>
            <div><dt>{t("What the agreements say")}</dt><dd>{t(x.deal)}</dd></div>
            <div><dt>{t("What to watch")}</dt><dd>{t(x.watch)}</dd></div>
          </dl>
          <p className="fig-src">{x.refs.length > 0 && <><ClauseLinks refs={x.refs as Ref[]} lang={lang} />; </>}<SourceItems list={x.sources} lang={lang} /></p>
        </section>
      )))}
      <section aria-labelledby="ab-more">
        <h2 id="ab-more">{t("Read next")}</h2>
        <ul className="ab-more">
          <li><Link href={link("/government#agreements")}>{t("What the coalition agreements promise")}</Link></li>
          <li><Link href={link("/issues/religion-state")}>{t("Religion and state")}</Link></li>
          <li><Link href={link("/government/how-it-could-end")}>{t("The deadlines that matter")}</Link></li>
          <li><Link href={link("/american-lens")}>{t("The American lens")}</Link></li>
        </ul>
      </section>
      <p className="fig-src">{t("Checked {0}. We read the Hebrew agreements with automated translation, and no Hebrew-reading lawyer has reviewed this page.", mediumDate(data.checked, lang))}</p>
    </div>
  );
}
