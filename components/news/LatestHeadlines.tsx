import "@/components/news.css";
import { parties } from "@/lib/data";
import { FEEDS, fetchNews } from "@/lib/news";
import { electionVocabulary, groupNews, splitHeadlines, type NewsGroup } from "@/lib/news-grouping";
import { AccessLabels, paywalledOutlets } from "./access";

const IL = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Jerusalem", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
const vocabulary = electionVocabulary(parties);
/** How many headlines show before a reader asks for the rest. */
const FIRST = 8;

function Headlines({ groups }: { groups: NewsGroup[] }) {
  return (
    <ol className="nw-list">
      {groups.map(({item:it,sources}) => (
        <li key={`${it.url}-${it.published}`}>
          <span className="nw-meta">
            <b>{it.outlet}</b>
            <time dateTime={it.published}>{IL.format(new Date(it.published))}</time>
            <AccessLabels url={it.url} />
          </span>
          <div className="nw-body">
          <a href={it.url} target="_blank" rel="noopener" className="nw-title">
            {it.title}
          </a>
          {it.summary && <span className="nw-sum">{it.summary}</span>}
          {sources.length > 1 && <details className="nw-group"><summary>{sources.length} outlets ran this headline</summary><ul>{sources.map((s,i)=><li key={`${s.url}-${i}`}><a href={s.url} target="_blank" rel="noopener">{s.outlet}: {s.title}</a>, <time dateTime={s.published}>{IL.format(new Date(s.published))}</time><AccessLabels url={s.url} /></li>)}</ul></details>}
          </div>
        </li>
      ))}
    </ol>
  );
}

/** Headlines from the last three days that name a party, a leader or a term from Israeli politics, newest first. English only. */
export default async function LatestHeadlines({ revalidate }: { revalidate: number }) {
  const news = await fetchNews({ sinceHours: 72, revalidate });
  const { election } = splitHeadlines(groupNews(news.items).slice(0, 120), vocabulary);
  const outlets = [...new Set(FEEDS.map((f) => f.outlet))], paywalled = paywalledOutlets(election.flatMap((g) => [g.item, ...g.sources]));
  return (
    <div className="nw">
      <h3 className="sec-h3">Latest headlines</h3>
      <p className="fig-src">
        From {outlets.length} English-language outlets over the last three days, newest first, in Israel time. Updated {IL.format(new Date(news.fetchedAt))}.
        {news.indexed.length > 0 && ` ${news.indexed.join(" and ")} via Bing News, because ${news.indexed.length > 1 ? "their own feeds block" : "its own feed blocks"} our server.`}
        {news.failed.length > 0 && ` Not reachable on this refresh: ${news.failed.join(", ")}.`}
      </p>
      <Headlines groups={election.slice(0, FIRST)} />
      {election.length > FIRST && <details className="nw-other"><summary>{election.length - FIRST} more headlines</summary><Headlines groups={election.slice(FIRST)} /></details>}
      {election.length === 0 && <p>No headlines could be loaded just now. Please try again in a few minutes.</p>}
      {paywalled.length > 0 && <p className="fig-src">Some {paywalled.join(" and ")} links may require a subscription. Other outlets may also charge.</p>}
    </div>
  );
}
