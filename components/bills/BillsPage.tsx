import Link from "next/link";
import PageHead from "@/components/PageHead";
import { SourceItems } from "@/components/SourceList";
import ClauseLinks from "@/components/government/ClauseLinks";
import data from "@/data/bills.json";
import { promises, type Ref } from "@/lib/coalition-agreements";
import { mediumDate, shortDate } from "@/lib/format";
import { editionPath, locale, type Lang } from "@/lib/i18n";
import { pageText } from "@/lib/i18n/page-text";
import { votes as recorded } from "@/lib/knesset";
import "./bills.css";

type Vote = { date: string; for?: number; against?: number; /** A vote in data/knesset-votes.json, which then carries the count. */ vote?: number };
type Bill = (typeof data.bills)[number] & { government?: boolean; refs?: Ref[]; votes: Partial<Record<Stage, Vote>> };
const STAGES = ["early", "first", "final"] as const;
type Stage = (typeof STAGES)[number];

export const countOf = (v: Vote): [number, number] | null => {
  if (v.vote) { const r = recorded.find((x) => x.id === v.vote)!; return [r.for.length, r.against.length]; }
  return v.for === undefined ? null : [v.for, v.against!];
};
const billUrl = (id: number) => `https://main.knesset.gov.il/activity/legislation/laws/pages/lawbill.aspx?t=lawsuggestionssearch&lawitemid=${id}`;

/** /bills: every bill that matters, by how far it has got. Words and votes in data/bills.json; promises come from the agreements file. */
export default function BillsPage({ lang = "en" }: { lang?: Lang }) {
  const t = pageText(lang), link = (p: string) => editionPath(p, lang)!;
  const bills = data.bills as Bill[], n = (x: number) => x.toLocaleString(locale(lang));
  const names: Record<Stage, string> = { early: t("Early vote"), first: t("First vote"), final: t("Final votes") };
  const cell = (b: Bill, s: Stage) => {
    const v = b.votes[s];
    if (v) {
      const c = countOf(v), lost = !!c && c[0] < c[1];
      return <td key={s} className={lost ? "lost" : "won"} data-stage={names[s]}><b>{lost ? t("Rejected") : t("Passed")}</b><span>{shortDate(v.date, lang)}{c && <><i aria-hidden="true"> · </i><bdi dir="ltr">{n(c[0])}–{n(c[1])}</bdi></>}</span></td>;
    }
    if (s === "early" && b.government) return <td key={s} className="na" data-stage={names[s]}><span>{t("Not needed")}</span></td>;
    const open = b.group !== "stopped" && STAGES.find((x) => !b.votes[x] && !(x === "early" && b.government)) === s;
    return <td key={s} className={open ? "next" : "none"} data-stage={names[s]}>{open ? <b>{t("Next")}</b> : <span aria-hidden="true">–</span>}</td>;
  };
  return (
    <div className="wrap bl">
      <PageHead title={t("The bills that matter")} standfirst={t(data.standfirst)} />
      <figure className="bl-track" data-testid="bill-track">
        <table>
          <thead><tr><th scope="col">{t("Bill")}</th>{STAGES.map((s) => <th key={s} scope="col">{names[s]}</th>)}</tr></thead>
          {data.groups.map((g) => (
            <tbody key={g.id}>
              <tr className="bl-group"><th colSpan={4} scope="colgroup">{t(g.name)}</th></tr>
              {bills.filter((b) => b.group === g.id).map((b) => <tr key={b.id}><th scope="row"><a href={`#${b.id}`}>{t(b.title)}</a></th>{STAGES.map((s) => cell(b, s))}</tr>)}
            </tbody>
          ))}
        </table>
        <figcaption className="fig-src">{t("The first number is votes in favor. A member's own bill needs an early vote, then a first vote, then the second and third votes, which are held together. A government bill skips the early vote. A committee works on it between votes.")}</figcaption>
      </figure>

      <section aria-labelledby="bl-promised">
        <h2 id="bl-promised">{t("Promised, with no government bill yet")}</h2>
        <ul className="bl-promised">
          {data.promised.map((id) => promises.find((p) => p.id === id)!).map((p) => (
            <li key={p.id}><b>{t("By {0}", mediumDate(p.date, lang))}</b><div><strong>{t(p.title)}</strong><p>{p.texts.map((x) => t(x)).join(" ")}</p><p className="fig-src"><ClauseLinks refs={p.refs} lang={lang} /></p></div></li>
          ))}
          <li><b>{t("No date")}</b><div><strong>{t(data.undated.title)}</strong><p>{t(data.undated.text)}</p><p className="fig-src"><ClauseLinks refs={data.undated.refs as Ref[]} lang={lang} /></p></div></li>
        </ul>
      </section>

      {data.groups.map((g) => (
        <section key={g.id} aria-labelledby={`g-${g.id}`}>
          <h2 id={`g-${g.id}`}>{t(g.name)}</h2>
          {bills.filter((b) => b.group === g.id).map((b) => (
            <article key={b.id} aria-labelledby={b.id}>
              <h3 id={b.id}>{t(b.title)}</h3>
              <p>{t(b.what)}</p>
              <p><b>{g.id === "stopped" ? t("What happened:") : t("What comes next:")}</b> {t(b.next)}</p>
              <p className="fig-src">{b.refs && <><ClauseLinks refs={b.refs} lang={lang} />; </>}<SourceItems list={b.sources} lang={lang} />{b.bill && <>; <a href={billUrl(b.bill)} hrefLang="he">{t("the Knesset's page for the bill (Hebrew)")}</a></>}</p>
            </article>
          ))}
        </section>
      ))}

      <section aria-labelledby="bl-more">
        <h2 id="bl-more">{t("Read next")}</h2>
        <ul className="bl-more">
          <li><Link href={link("/government#agreements")}>{t("What the coalition agreements promise")}</Link></li>
          <li><Link href={link("/this-week")}>{t("This week in the Knesset")}</Link></li>
          <li><Link href={link("/parliament")}>{t("How each member voted")}</Link></li>
          <li><Link href={link("/government/how-it-could-end")}>{t("The deadlines that matter")}</Link></li>
        </ul>
      </section>
      <p className="fig-src">{t("Checked {0} against the Knesset's open data. We chose these bills because they were voted on and reported widely, or because the coalition agreements promise them. Hundreds more have been submitted.", mediumDate(data.checked, lang))}</p>
    </div>
  );
}
