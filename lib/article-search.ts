import type { ArticleMeta } from "./articles";
import { ELECTION_DAY } from "./election-date";

/**
 * What a search result and a browser tab say for the background articles: the question the page answers. A heading like
 * "Settlers" makes sense inside the site's menus and says little in a list of results. The heading itself stays in the
 * article's own file. English only: the other editions take their titles from the reviewed translations.
 */
export const ARTICLE_SEARCH_TITLES: Readonly<Record<string, string>> = {
  "/issues/courts": "Israel's judicial overhaul explained: the Supreme Court fight",
  "/issues/economy": "Israel's economy and cost of living: prices, war costs, budget",
  "/issues/haredi-draft": "Israel's Haredi draft fight explained: who serves, who is exempt",
  "/issues/palestinian-state": "Where Israel's parties stand on a Palestinian state",
  "/issues/religion-state": "Religion and state in Israel: marriage, conversion, kashrut",
  "/issues/war-hostages": "The Gaza war, the hostages and the October 7 inquiry, explained",
  "/issues/west-bank": "West Bank annexation explained: what Israel has changed since 2023",
  "/communities/druze": "Who are Israel's Druze? Villages, army service and votes",
  "/communities/ethiopian-israelis": "Who are Ethiopian-Israelis? Where they live and how they vote",
  "/communities/haredim": "Who are the Haredim? Israel's fastest-growing Jewish community",
  "/communities/masorti": "Masorti Israelis: who Israel's traditional Jews are, how they vote",
  "/communities/palestinian-citizens": "Palestinian citizens of Israel: who they are and how they vote",
  "/communities/religious-zionists": "Who are Israel's religious Zionists, and how do they vote?",
  "/communities/russian-speakers": "Russian-speaking Israelis: who they are and how they vote",
  "/communities/secular": "Secular Israelis (hilonim): who they are and how they vote",
  "/communities/settlers": "Israeli settlers: who they are, where they live, how they vote",
  "/how-it-works/forming-a-government": "How an Israeli government is formed, step by step",
  "/how-it-works/minority-government": "Israel's minority government explained: ruling without 61 seats",
  "/how-it-works/seats": "How Israel turns votes into Knesset seats: the 3.25% threshold",
  "/how-it-works/voting": "How voting works in Israel: paper ballots, envelopes, the count",
  "/how-it-works/who-votes": "Who can vote in Israel, and who can't",
};

const BASE = "https://www.israelvotes.org";
const ORGANIZATION = { "@type": "Organization", name: "Israel Votes", url: `${BASE}/` };
/** JSON that is safe inside a script tag. */
const script = (data: object) => JSON.stringify(data).replaceAll("<", "\\u003c");

/** The article and its place in the site, as schema.org data for search engines. Null for pages that are not background articles. */
export function articleData(path: string, meta: ArticleMeta, section: { href: string; title: string }): string | null {
  if (!(path in ARTICLE_SEARCH_TITLES)) return null;
  const url = BASE + path;
  return script({
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article", headline: meta.title, description: meta.dek, url, mainEntityOfPage: url, inLanguage: "en", dateModified: meta.checked,
        author: { "@type": "Person", name: "Rabbi Daniel Bogard", url: `${BASE}/about` },
        publisher: ORGANIZATION,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: section.title, item: BASE + section.href },
          { "@type": "ListItem", position: 2, name: meta.title, item: url },
        ],
      },
    ],
  });
}

/** A daily briefing or weekly summary. Its author is the site: these are written with Claude or another model, and the page says so. */
export function newsData(date: string, title: string, description: string, published = date): string {
  const url = `${BASE}/news/${date}`;
  return script({
    "@context": "https://schema.org", "@type": "NewsArticle", headline: title, description, url, mainEntityOfPage: url, inLanguage: "en",
    datePublished: published, author: ORGANIZATION, publisher: ORGANIZATION,
  });
}

/** The tables a page offers as a CSV download, for data search engines. */
export const DATASETS = {
  results: { path: "/results", name: "Israel's 2026 Knesset election: votes and seats by list", description: "Votes and Knesset seats for every list in Israel's October 27, 2026 election, from the Central Elections Committee's official results, with the source and retrieval date in each row.", covers: ELECTION_DAY },
  polls: { path: "/results#polls", name: "Polls of Israel's 2026 Knesset election: seats by list and pollster", description: "Published seat polls before Israel's October 27, 2026 election: pollster, publication date, fieldwork, list and projected seats, with a link to the source of each poll.", covers: "2026" },
} as const;
export function datasetData(kind: keyof typeof DATASETS): string {
  const { path, name, description, covers } = DATASETS[kind];
  return script({
    "@context": "https://schema.org", "@type": "Dataset", name, description, url: BASE + path, inLanguage: "en", temporalCoverage: covers, isAccessibleForFree: true,
    spatialCoverage: "Israel", license: "https://creativecommons.org/licenses/by-nc/4.0/", creator: ORGANIZATION,
    distribution: [{ "@type": "DataDownload", encodingFormat: "text/csv", contentUrl: `${BASE}/api/export?kind=${kind}&lang=en` }],
  });
}
