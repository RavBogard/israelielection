import Link from "next/link";
import { localFigure } from "@/lib/i18n/figures";
import PageHead from "@/components/PageHead";
import SourcesBox from "@/components/SourcesBox";
import { ballotLists } from "@/lib/ballot";
import { mediumDate } from "@/lib/format";
import { blocChange, certified, families, nearMisses, rollParts, turnoutRows, voters, type RollPart, type SourceId } from "@/lib/voters";
import { editionPath, isRtl, type Lang } from "@/lib/i18n";
import { pageDict, pageText, sourceName } from "@/lib/i18n/page-text";
import { comma } from "@/lib/i18n/page-text-client";
import TownGroups from "./TownGroups";
import { townGroupStrings } from "./town-group-strings";
import "./voters.css";

export const VOTERS_DESCRIPTION = "The 2026 Knesset vote against 2022: turnout, which parties gained and lost votes, how districts and towns voted, and the votes that won no seat.";

/** The page's figures in the reader's language. Bar widths stay plain numbers. */
const figures = (lang: Lang) => {
  const int = (n: number) => localFigure(Math.round(n).toLocaleString("en-US"), lang);
  return {
    int,
    about: (n: number) => int(Math.round(n / 1000) * 1000),
    signed: (n: number) => `${n < 0 ? "−" : "+"}${int(Math.abs(n))}`,
    pct: (n: number, d = 1) => localFigure(`${n.toFixed(d)}%`, lang),
  };
};
const PARTS: Record<RollPart["id"], string> = {
  net: "Netanyahu bloc", opp: "Anti-Netanyahu bloc", arab: "Arab-led lists", below: "Lists below the threshold", invalid: "Invalid ballot", none: "Did not vote",
};
const SHORT: Record<string, string> = { yashar: "Yashar!", byachad: "B'Yachad", yb: "Yisrael Beiteinu", otzma: "Otzma Yehudit", poi: "Amcha Yisrael", likud: "Likud", shas: "Shas", utj: "United Torah Judaism", rz: "Religious Zionism–Zehut", dem: "The Democrats", jl: "Joint List", raam: "Ra'am", res: "The Reservists–Economic" };
const names: Record<string, string> = { ...Object.fromEntries(ballotLists.map((l) => [l.profile ?? l.id, l.name])), ...SHORT };
/** An official body's name is translated; a news outlet's stays as published. */
const outlet = (id: SourceId, lang: Lang) => sourceName(voters.sources[id].outlet, lang) ?? voters.sources[id].outlet;
const Src = ({ ids, lang }: { ids: SourceId[]; lang: Lang }) => (
  <>{ids.map((id, i) => <span key={id}>{i > 0 && "; "}<a href={voters.sources[id].url}>{outlet(id, lang)}{id === "cec" ? ", 2026" : id === "cec22" ? ", 2022" : ""}</a></span>)}</>
);

function Roll({ lang }: { lang: Lang }) {
  const { int, pct } = figures(lang);
  const t = pageText(lang);
  const years = [2022, 2026] as const, rolls = years.map(rollParts), max = Math.max(...rolls.map((r) => r.eligible));
  return (
    <figure className="vt-fig">
      <figcaption className="vt-cap">{t("Every eligible voter, by what became of the vote")}</figcaption>
      {rolls.map((r, i) => (
        <div key={years[i]} className="vt-roll">
          <p><b>{years[i]}</b> {t("{0} eligible", int(r.eligible))}</p>
          <div className="vt-bar tall" style={{ width: `${(r.eligible / max) * 100}%` }} aria-hidden="true">
            {r.parts.map((p) => { const s = p.n / r.eligible; return <i key={p.id} className={`vt-${p.id}`} style={{ width: `${s * 100}%` }}>{s > 0.05 && pct(s * 100, 0)}</i>; })}
          </div>
        </div>
      ))}
      <ul className="fig-key">{rolls[0].parts.map((p) => <li key={p.id}><i className={`vt-sw vt-${p.id}`} />{t(PARTS[p.id])}</li>)}</ul>
      <details className="vt-table"><summary>{t("The numbers")}</summary>
        <div className="table-scroll" tabIndex={0} role="region" aria-label={t("Eligible voters by outcome")}><table className="data-table">
          <thead><tr><th scope="col">{t("Outcome")}</th><th scope="col" className="num">2022</th><th scope="col" className="num">2026</th></tr></thead>
          <tbody>{rolls[0].parts.map((p, i) => <tr key={p.id}><th scope="row">{t(PARTS[p.id])}</th><td className="num">{int(p.n)}</td><td className="num">{int(rolls[1].parts[i].n)}</td></tr>)}</tbody>
        </table></div>
      </details>
      <p className="fig-note">{t("Shares are of all eligible voters. Blocs are as they stood at the election and count only lists that won seats. United Torah Judaism, in the Netanyahu bloc here, later joined Gadi Eisenkot's government.")}</p>
      <p className="fig-src">{t("Certified {0}.", mediumDate(certified.date, lang))} {t("Sources:")} <Src ids={["cec", "jns", "netunim", "cec22"]} lang={lang} />.</p>
    </figure>
  );
}

function Change({ lang }: { lang: Lang }) {
  const { pct, signed } = figures(lang);
  const t = pageText(lang);
  const max = Math.max(...families.map((f) => Math.abs(f.change)));
  const rows = [...families].sort((a, b) => b.change - a.change);
  return (
    <figure className="vt-fig">
      <div className="table-scroll" tabIndex={0} role="region" aria-label={t("Votes by party family, 2022 and 2026")}><table className="data-table vt-change">
        <thead><tr><th scope="col">{t("Party family")}</th><th scope="col">{t("Change in votes")}</th><th scope="col" className="num">2022</th><th scope="col" className="num">2026</th></tr></thead>
        <tbody>{rows.map((f) => (
          <tr key={f.id}>
            <th scope="row">{t(f.to)}{f.from !== f.to && <small>2022: {t(f.from)}</small>}</th>
            <td><span className="vt-div"><i className={`vt-${f.bloc}${f.change < 0 ? " neg" : ""}`} style={{ width: `${(Math.abs(f.change) / max) * 50}%` }} /></span><b>{signed(f.change)}</b></td>
            <td className="num">{pct(f.shareThen * 100)}</td><td className="num">{pct(f.shareNow * 100)}</td>
          </tr>
        ))}</tbody>
      </table></div>
      <p className="fig-note">{t("Percentages are of valid votes. These are net changes between official counts. They do not show which individuals switched. The lists changed too, so each row pairs a 2022 list with its nearest successor.")}</p>
      <p className="fig-src">{t("Sources:")} <Src ids={["cec", "cec22"]} lang={lang} />.</p>
    </figure>
  );
}

function Turnout({ lang }: { lang: Lang }) {
  const { pct } = figures(lang);
  const t = pageText(lang);
  const rows = [turnoutRows[0], ...turnoutRows.slice(1).sort((a, b) => b.change - a.change)];
  const x = (v: number) => ((v - 30) / 60) * 100;
  return (
    <figure className="vt-fig">
      <ul className="vt-dumb">
        <li className="vt-axis" aria-hidden="true"><span /><span className="vt-track">{[30, 50, 70, 90].map((v) => <i key={v} style={{ left: `${x(v)}%` }}>{v}%</i>)}</span><span /></li>
        {rows.map((r) => (
          <li key={r.label}>
            <span className="vt-name">{t(r.label)}</span>
            <span className="vt-track" aria-hidden="true"><i className="line" style={{ left: `${x(Math.min(r.then, r.now))}%`, width: `${x(Math.max(r.then, r.now)) - x(Math.min(r.then, r.now))}%` }} /><i className="dot then" style={{ left: `${x(r.then)}%` }} /><i className="dot" style={{ left: `${x(r.now)}%` }} /></span>
            <span className="vt-read"><span className="sr-only">2022: </span>{pct(r.then, 0)} <span aria-hidden="true">{isRtl(lang) ? "←" : "→"}</span><span className="sr-only">, 2026: </span> <b>{pct(r.now, 0)}</b></span>
          </li>
        ))}
      </ul>
      <p className="fig-note">{t("Hollow dot 2022, solid dot 2026. These figures count votes cast at local polling stations. They leave out the 450,074 valid double-envelope votes (soldiers, hospital patients, prisoners, diplomats), which is why they sit below the national 78.0%.")}</p>
      <p className="fig-src">{t("2022 computed from the committee's file:")} <Src ids={["cec22"]} lang={lang} />. {t("2026 from an unofficial site that computes from the committee's final file:")} <a href={voters.sources["elections26-turnout"].url}>elections26.app</a>. {t("Netivot:")} <Src ids={["toi-shas"]} lang={lang} />. {t("Double envelopes:")} <Src ids={["netunim"]} lang={lang} />.</p>
    </figure>
  );
}

function Districts({ lang }: { lang: Lang }) {
  const { pct } = figures(lang);
  const t = pageText(lang);
  return (
    <figure className="vt-fig">
      <div className="vt-bar-head"><span>{t("Share of the vote, 2026")}</span><span>{t("Turnout")}</span></div>
      {voters.districts.map((d) => (
        <div key={d.name} className="vt-bar-row wide">
          <span className="vt-name">{t(d.name)}</span>
          <div className="vt-bar" role="img" aria-label={`${t(d.name)}: ${(["net", "opp", "arab"] as const).map((b) => `${t(PARTS[b])} ${d[b]}%`).join(comma(lang))}`}>
            {(["net", "opp", "arab"] as const).map((b) => <i key={b} className={`vt-${b}`} style={{ width: `${d[b]}%` }}>{d[b] >= 9 && pct(d[b], 0)}</i>)}
          </div>
          <span className="vt-turnout">{pct(d.turnout, 0)}</span>
        </div>
      ))}
      <ul className="fig-key">{(["net", "opp", "arab"] as const).map((b) => <li key={b}><i className={`vt-sw vt-${b}`} />{t(PARTS[b])}</li>)}</ul>
      <p className="fig-note">{t("This source also counts lists that won no seats: the Reservists with the anti-Netanyahu bloc, and small allied lists with the Netanyahu bloc. Double-envelope votes have no district.")}</p>
      <p className="fig-src">{t("Computed from the committee's final file by an unofficial site:")} <a href={voters.sources["elections26-blocs"].url}>elections26.app</a>, {mediumDate(voters.sources["elections26-blocs"].date, lang)}.</p>
    </figure>
  );
}

export default function VotersPage({ lang = "en" }: { lang?: Lang }) {
  const { int, about, pct } = figures(lang);
  const t = pageText(lang);
  const c = certified, below = (y: 2022 | 2026) => rollParts(y).parts.find((p) => p.id === "below")!.n;
  return (
    <div className="wrap vt">
      <PageHead title={t("How Israel voted")} standfirst={t("Turnout reached {0}, up from 71% in 2022. The Netanyahu bloc's lists gained about {1} votes, and the Arab-led lists gained about {2}.", pct((c.voted / c.eligible) * 100, 0), about(blocChange("net")), about(blocChange("arab")))} />
      <Roll lang={lang} />

      <h2 className="sec-h">{t("Which parties gained and lost votes")}</h2>
      <p className="note">{t("Likud won more votes than in 2022 and still lost five seats, because the total vote grew faster. Shas lost almost a quarter of its votes.")}</p>
      <Change lang={lang} />

      <h2 className="sec-h">{t("Where each list's supporters came from")}</h2>
      <p className="note">{t("This is a poll taken seven weeks before the election, so treat it as a guide. No survey of how people switched, taken after the vote, was found as of {0}.", mediumDate(voters.checked, lang))}</p>
      <figure className="vt-fig">
        <div className="table-scroll" tabIndex={0} role="region" aria-label={t("2022 vote of each list's supporters")}><table className="data-table">
          <thead><tr><th scope="col">{t("Supporters of")}</th><th scope="col">{t("Said they voted in 2022 for")}</th></tr></thead>
          <tbody>{voters.survey.rows.map((r) => <tr key={r.id}><th scope="row">{t(names[r.id])}</th><td>{r.from.map(([n, v]) => `${t(String(n))} ${v}%`).join(comma(lang))}</td></tr>)}</tbody>
        </table></div>
        <p className="fig-note">{t("Largest answers only, so rows do not add to 100%. The whole poll had 504 respondents and a margin of ±4.4%. Each row rests on far fewer people, and the poll did not publish how many. Amcha Yisrael did not pass the threshold.")}</p>
        <p className="fig-src"><Src ids={["midgam"]} lang={lang} />, {mediumDate(voters.sources.midgam.date, lang)}.</p>
      </figure>

      <h2 className="sec-h">{t("Turnout rose most in Arab towns")}</h2>
      <p className="note">{t("Estimates for Arab towns as a whole run from about 77% to 78.4%, depending on which places are counted. The Israel Democracy Institute puts 2022 at 53.2%.")} <span className="fig-src">(<Src ids={["idi-turnout", "dayan"]} lang={lang} />)</span></p>
      <Turnout lang={lang} />

      <h2 className="sec-h">{t("The vote by district")}</h2>
      <Districts lang={lang} />

      <h2 className="sec-h">{t("How different kinds of towns voted")}</h2>
      <p className="note">{t("These are results for places, not for groups of people: every town is mixed to some degree. Some towns appear in more than one set.")}</p>
      <TownGroups names={lang === "en" ? names : Object.fromEntries(Object.entries(SHORT).map(([id, n]) => [id, t(n)]))} dict={pageDict(lang, townGroupStrings())} lang={lang} />
      <p className="fig-src">{t("Bars show lists that won seats in 2026 and the 2022 lists they grew from, as a share of valid votes.")} {t("Sources:")} <Src ids={["cec", "cec22"]} lang={lang} />. <Link href={editionPath("/vote-map", lang)!}>{t("Compare any locality from 2019 to 2022 on the vote map")}</Link></p>

      <h2 className="sec-h">{t("Votes that won no seat")}</h2>
      <p className="note">{t("Lists below the 3.25% threshold took {0} votes, or {1} of the total. In 2022 it was {2}, or {3}.", int(below(2026)), pct((below(2026) / c.valid) * 100), int(below(2022)), pct((below(2022) / 4764742) * 100))}</p>
      <figure className="vt-fig">
        <ul className="vt-miss">{nearMisses.map((m) => (
          <li key={m.name}><span className="vt-name">{t(m.name)} <small>{m.year}</small></span><span className="vt-missbar" aria-hidden="true"><i style={{ width: `${(m.votes / m.line) * 100}%` }} /></span><span className="vt-read"><b>{int(m.votes)}</b>{comma(lang)}{t("{0} short", int(m.line - m.votes))}</span></li>
        ))}</ul>
        <p className="fig-note">{t("The full width of each bar is that year's threshold. More valid votes would also have raised the threshold slightly.")}</p>
        <p className="fig-src">{t("Sources:")} <Src ids={["cec", "cec22"]} lang={lang} />.</p>
      </figure>

      <h2 className="sec-h">{t("What researchers say about why")}</h2>
      <dl className="vt-why">
        <div><dt>{t("Arab turnout")}</dt><dd>{t("The Israel Democracy Institute points to alienation under the outgoing government, crime, and campaigns that promised influence. Arik Rudnitzky of the Moshe Dayan Center adds that the movement to boycott Knesset elections was not active this time.")} <span className="fig-src">(<Src ids={["idi-turnout", "dayan"]} lang={lang} />)</span></dd></div>
        <div><dt>{t("The fall in Shas's vote")}</dt><dd>{t("In Netivot, Shas went from 42.5% to 28.9%. Prof. Momi Dahan links losses in such towns to the party's stand against the draft. A rabbinic family with a local following also backed Otzma Yehudit.")} <span className="fig-src">(<Src ids={["toi-shas"]} lang={lang} />)</span></dd></div>
        <div><dt>{t("Votes cast in double envelopes")}</dt><dd>{t("These come largely from soldiers. B'Yachad won 13.5% of them against 9.0% at regular stations, and Religious Zionism–Zehut 9.9% against 4.7%.")} <span className="fig-src">(<Src ids={["elections26-envelopes"]} lang={lang} />)</span></dd></div>
        <div><dt>{t("Views of the result")}</dt><dd>{t("A month later, 61% of Israelis said they were dissatisfied with the result and 36% satisfied. Among Jewish Israelis 27% were satisfied, and among Palestinian citizens of Israel 77%.")} <span className="fig-src">(<Src ids={["idi-index"]} lang={lang} />)</span></dd></div>
      </dl>
      <p className="note">{t("No published survey yet breaks down the 2026 vote by religiosity, age or origin.")} <Link href={editionPath("/communities", lang)!}>{t("The community pages give the latest figures for each group")}</Link></p>

      <SourcesBox count={Object.keys(voters.sources).length} lang={lang}>
        {Object.entries(voters.sources).map(([id, s]) => <li key={id}><b>{outlet(id as SourceId, lang)}</b>: <a href={s.url}>{sourceName(s.title, lang) ?? <bdi lang="en">{s.title}</bdi>}</a>{comma(lang)}{s.date ? mediumDate(s.date, lang) : t("undated")}.</li>)}
      </SourcesBox>
    </div>
  );
}
