import { describe, expect, it } from "vitest";
import { GET } from "@/app/api/oembed/route";
import { NextRequest } from "next/server";
import { LANGS } from "./i18n";
import { KNESSET_TEXT } from "./i18n/knesset";
import { votes } from "./knesset";
import { privateAnalyticsPath } from "./analytics-privacy";
import { widgetItems, widgetVote, widgetVotes } from "./widget-items";
import { embedCode, readEmbedUrl, WIDGETS, widgetPath } from "./widgets";

const ask = async (query: string) => { const r = await GET(new NextRequest(`https://www.israelvotes.org/api/oembed?${query}`)); return { status: r.status, body: await r.json() }; };

describe("widgets for other sites", () => {
  it("offers something under every widget in every language, at an address that reads back", () => {
    for (const lang of LANGS) for (const w of WIDGETS) {
      const items = widgetItems(w.id, lang);
      expect(items.length, `${w.id} ${lang}`).toBeGreaterThan(0);
      for (const i of items) expect(readEmbedUrl(`https://www.israelvotes.org${widgetPath(w.id, i.id, lang)}`)).toMatchObject({ id: w.id, item: i.id, lang });
    }
  });
  it("offers only votes with a plain title, newest first, and keeps any vote's address", () => {
    const list = widgetVotes();
    expect(widgetVote("latest")).toBe(list[0]);
    expect(list.every((v, i) => KNESSET_TEXT.en.votes[v.id] && (!i || v.at <= list[i - 1].at))).toBe(true);
    for (const v of votes) expect(widgetVote(String(v.id))).toBe(v);
  });
  it("opens the 120 seats on any moment the site can send, with today first", () => {
    const items = widgetItems("moment", "en");
    expect(items[0].id).toBe("today");
    expect(items.find((i) => i.id === "2021-06-13")).toMatchObject({ title: "One vote ends twelve years", picture: { src: "/api/card/seats/en/2021-06-13", page: "/seats/2021-06-13" } });
    expect(new Set(items.map((i) => i.id)).size).toBe(items.length);
    expect(widgetItems("moment", "ar").some((i) => i.picture)).toBe(false);
  });
  it("answers oEmbed with a quoted link and the frame, in the order WordPress reads", async () => {
    const { status, body } = await ask(`url=${encodeURIComponent("https://israelvotes.org/he/embed/party/raam?theme=dark")}&maxwidth=500`);
    expect(status).toBe(200);
    expect(body).toMatchObject({ version: "1.0", type: "rich", width: 500 });
    expect(body.html).toMatch(/^<blockquote>.*<\/blockquote><iframe src="https:\/\/www\.israelvotes\.org\/he\/embed\/party\/raam\?theme=dark"/);
  });
  it("answers for the two older widgets, and refuses anything else", async () => {
    expect((await ask(`url=${encodeURIComponent("https://www.israelvotes.org/embed/deadlines")}`)).status).toBe(200);
    for (const url of ["https://example.org/embed/party/raam", "https://www.israelvotes.org/embed/party/nobody", "https://www.israelvotes.org/government", "javascript:alert(1)", ""]) expect((await ask(`url=${encodeURIComponent(url)}`)).status).toBe(404);
    expect((await ask("url=x&format=xml")).status).toBe(501);
  });
  it("escapes a title inside the code", () => { expect(embedCode("/embed/party/raam", 1, `A "b" <c>`)).toContain('title="A &quot;b&quot; &lt;c>"'); });
  it("never loads analytics on someone else's page", () => {
    for (const p of ["/embed/vote/latest", "/he/embed/grid"]) expect(privateAnalyticsPath(p)).toBe(true);
    expect(privateAnalyticsPath("/widgets")).toBe(false);
  });
});
