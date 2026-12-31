import { describe, expect, it } from "vitest";
import { ARTICLE_SEARCH_TITLES, articleData, DATASETS, datasetData, newsData } from "./article-search";
import { buildExport } from "./export-data";
import { COMMUNITIES, GUIDES, ISSUES } from "./articles";

const paths = [...ISSUES.map((s) => `/issues/${s}`), ...COMMUNITIES.map((s) => `/communities/${s}`), ...GUIDES.map((s) => `/how-it-works/${s}`)];
const meta = { title: "Settlers", dek: "A <b> dek", checked: "2026-12-30" };

describe("article search titles", () => {
  it("cover every background article, each short and different", () => {
    expect(Object.keys(ARTICLE_SEARCH_TITLES).sort()).toEqual([...paths].sort());
    const titles = Object.values(ARTICLE_SEARCH_TITLES);
    expect(new Set(titles).size).toBe(titles.length);
    for (const t of titles) expect(t.length, t).toBeLessThanOrEqual(66);
  });
  it("describe the article under its own heading and date, safely inside a script tag", () => {
    const text = articleData("/communities/settlers", meta, { href: "/vote-map#communities", title: "Communities" })!;
    expect(text).not.toContain("<");
    const [article, crumbs] = JSON.parse(text)["@graph"];
    expect(article).toMatchObject({ "@type": "Article", headline: "Settlers", description: "A <b> dek", dateModified: "2026-12-30", url: "https://www.israelvotes.org/communities/settlers" });
    expect(crumbs.itemListElement.map((i: { item: string }) => i.item)).toEqual(["https://www.israelvotes.org/vote-map#communities", "https://www.israelvotes.org/communities/settlers"]);
  });
  it("leave other pages alone", () => {
    expect(articleData("/about", meta, { href: "/about", title: "About" })).toBeNull();
  });
});

describe("news and data labels", () => {
  it("name the site as the author of a briefing", () => {
    const news = JSON.parse(newsData("2026-10-20", "Briefing, October 20, 2026", "First sentence.", "2026-10-20T05:00:00Z"));
    expect(news).toMatchObject({ "@type": "NewsArticle", url: "https://www.israelvotes.org/news/2026-10-20", datePublished: "2026-10-20T05:00:00Z", author: { "@type": "Organization" } });
  });
  it("point each data table at a download that exists", async () => {
    for (const kind of Object.keys(DATASETS) as (keyof typeof DATASETS)[]) {
      const data = JSON.parse(datasetData(kind)), url = new URL(data.distribution[0].contentUrl);
      expect(url.searchParams.get("kind")).toBe(kind);
      expect(data.description.length).toBeGreaterThanOrEqual(50);
      expect((await buildExport(kind, url.searchParams))?.headers).toContain("Seats");
    }
  });
});
