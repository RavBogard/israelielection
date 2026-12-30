import Link from "next/link";
import "@/components/article/article.css";
import Timeline from "@/components/Timeline";
import results from "@/data/results.json";
import timelineJson from "@/data/timeline.json";
import { decadeOf, type Source, type Timeline as Data } from "@/lib/timeline";
import { applyLiveElection, type LiveElectionFigures } from "@/lib/timeline-live";
import PageHead from "@/components/PageHead";
import AfterTheVote from "@/components/history/AfterTheVote";
import { recent, recentApplies, turningPoints, withRecent } from "@/lib/timeline-26";
import { recentIn } from "@/lib/i18n/recent-timeline";
import { pageText } from "@/lib/i18n/page-text";

import { translatedTool } from "@/lib/reference/catalog";
import { editionPath, type Lang } from "@/lib/i18n";
import { historyText, historicalDate } from "@/lib/i18n/history";

function Cite({ s, lang }: { s: Source; lang: Lang }) {
  return (
    <a href={s.url}>
      {s.name}
      {s.date ? `, ${historicalDate(s.date, lang)}` : ""}
    </a>
  );
}

export default function TimelinePage({ lang = "en", live = null }: { lang?: Lang; live?: LiveElectionFigures | null }) {
  const edition = translatedTool("tools:timeline", lang, timelineJson),
    // The record since the count follows the edition's own text: English where the older record is still shown in English.
    merged = recentApplies(),
    since = edition.contentLang === "en" ? recent : recentIn(lang),
    data = merged ? withRecent(edition.data as Data, since) : applyLiveElection(edition.data as Data, live),
    track = merged ? withRecent(edition.data as Data, turningPoints(since)) : data,
    t = historyText(lang),
    date = (value: string) => historicalDate(value, lang);

  const decades = [...new Set(data.events.map((e) => decadeOf(e.date)))];
  return (
    <div
      className="wrap article-page timeline-page"
      data-historical-edition="2026"
      data-historical-view="timeline"
    >
      <PageHead title={t.timelineTitle} standfirst={merged ? pageText(lang)("Elections, prime ministers and turning points since 1977, and day by day since the 2026 vote.") : t.timelineIntro} />
      {merged ? <AfterTheVote lang={lang} /> : <p className="note">{t.archive}</p>}
      {merged && <h2 className="sec-h">{pageText(lang)("Since 1977")}</h2>}
      {lang !== "en" && edition.state !== "ready" && (
        <p className="note" role="status">
          {t.original}
        </p>
      )}

      <Timeline
        data={track}
        electionDay={results.election}
        until={merged ? data.checked : undefined}
        lang={lang}
        contentLang={edition.contentLang}
      />
      <p className="tl-checked">
        {t.checked}: <time dateTime={data.checked}>{date(data.checked)}</time>{merged && `. ${t.archive}`}
      </p>

      <div className="article-grid solo">
        <article className="article tl-list">
          <div className="body">
            <h2>{t.allEvents}</h2>
            {decades.map((d) => (
              <section key={d} aria-label={d}>
                <h3>
                  {d.slice(0, -1)}–{Number(d.slice(0, -1)) + 9}
                </h3>
                <ol>
                  {data.events
                    .filter((e) => decadeOf(e.date) === d)
                    .map((e) => (
                      <li key={e.date + e.title}>
                        <span className="d">
                          {date(e.date)}
                          {e.expected ? `, ${t.expected}` : ""}
                        </span>
                        <br />
                        <span lang={edition.contentLang} dir="auto">
                          <span className="t">{e.title}.</span> {e.text}
                        </span>{" "}
                        <span className="s">
                          (<Cite s={e.source} lang={lang} />)
                        </span>
                      </li>
                    ))}
                </ol>
              </section>
            ))}

            <h2>{t.elections}</h2>
            <p>
              <Link href={editionPath("/how-it-works/seats", lang)!}>
                {t.seats}
              </Link>{" "}
              ·{" "}
              <Link
                href={editionPath("/how-it-works/forming-a-government", lang)!}
              >
                {t.outcome}
              </Link>
            </p>
            <div className="tl-table">
              <table>
                <thead>
                  <tr>
                    <th scope="col">{t.election}</th>
                    <th scope="col">{t.largest}</th>
                    <th scope="col">{t.second}</th>
                    <th scope="col">{t.turnout}</th>
                    <th scope="col">{t.outcome}</th>
                  </tr>
                </thead>
                <tbody>
                  {data.elections.map((e) => (
                    <tr key={e.date}>
                      <th scope="row">
                        {date(e.date)}
                        <br />
                        <span className="s">
                          {t.election} {e.knesset}
                        </span>
                      </th>
                      <td>
                        <span lang={edition.contentLang} dir="auto">
                          {e.first?.list}
                        </span>{" "}
                        {e.first?.seats}
                        {!e.first && "—"}
                      </td>
                      <td>
                        <span lang={edition.contentLang} dir="auto">
                          {e.second?.list}
                        </span>{" "}
                        {e.second?.seats}
                        {!e.second && "—"}
                      </td>
                      <td>
                        {e.turnout !== undefined
                          ? `${e.turnout.toFixed(1)}%`
                          : "—"}
                      </td>
                      <td lang={edition.contentLang} dir="auto">
                        {e.status === "counting" && (
                          <>
                            <b>{t.counting}</b>
                            {e.asOf ? `. ${t.countAsOf} ${date(e.asOf)}. ` : ". "}
                          </>
                        )}
                        {e.outcome}{" "}
                        <span className="s">
                          (<Cite s={e.source} lang={lang} />
                          {e.outcomeSource && (
                            <>
                              ; <Cite s={e.outcomeSource} lang={lang} />
                            </>
                          )}
                          )
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h2>{t.primeMinisters}</h2>
            <div className="tl-table">
              <table>
                <thead>
                  <tr>
                    <th scope="col">{t.primeMinisters}</th>
                    <th scope="col">{t.party}</th>
                    <th scope="col">{t.from}</th>
                    <th scope="col">{t.to}</th>
                  </tr>
                </thead>
                <tbody>
                  {data.governments.map((g) => (
                    <tr key={g.from}>
                      <th scope="row">
                        {g.pm}{" "}
                        <span className="s">
                          (<Cite s={g.source} lang={lang} />)
                        </span>
                      </th>
                      <td>{g.party}</td>
                      <td>{date(g.from)}</td>
                      <td>{g.to ? date(g.to) : t.asRecorded}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
