import { expect, it } from "vitest";
import { captureAcrossOutlets } from "./briefing-acquisition";
import type { CapturedArticle } from "./briefing-verified";
import type { NewsItem } from "./news";
const item = (outlet: string, n: number, title = "Weather"): NewsItem => ({ outlet, title, url: `https://x.test/${outlet}/${n}`, published: new Date(Date.UTC(2026, 11, 29, 12) - n * 60000).toISOString(), summary: "" });
const reader = (open: string[]) => async (i: NewsItem) => (open.includes(i.outlet) ? ({ ...i, body: "text" } as CapturedArticle) : null);

it("reaches a readable outlet behind many newer articles from outlets that refuse", async () => {
  // December 29, 2026: the first 16 headlines were all from outlets that refuse, and nothing was read.
  const items = [...Array.from({ length: 25 }, (_, n) => item(n % 2 ? "Blocked" : "Paywalled", n)), item("JTA", 26), item("JTA", 40)];
  const r = await captureAcrossOutlets(items, reader(["JTA"]));
  expect(r.articles.map((a) => a.outlet)).toEqual(["JTA", "JTA"]);
  expect(r.outlets.find((o) => o.outlet === "Blocked")).toEqual({ outlet: "Blocked", attempted: 3, captured: 0 });
});
it("shares the eight readings between outlets, political headlines first", async () => {
  const items = [...Array.from({ length: 12 }, (_, n) => item("A", n)), item("A", 50, "Knesset passes budget"), ...Array.from({ length: 12 }, (_, n) => item("B", n + 20))];
  const r = await captureAcrossOutlets(items, reader(["A", "B"]));
  expect(r.articles).toHaveLength(8);
  expect(r.articles.filter((a) => a.outlet === "B")).toHaveLength(4);
  expect(r.articles[0].title).toBe("Knesset passes budget");
});
it("reports nothing captured when every outlet refuses", async () => {
  expect((await captureAcrossOutlets([item("A", 1), item("B", 2)], reader([]))).articles).toEqual([]);
});
