import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { describe, expect, it } from "vitest";
import ChangeMap from "./ChangeMap";
import SideMaps from "./SideMaps";
import EmbedPage from "./pages/EmbedPage";
import SeatGrid from "./SeatGrid";
import { LangProvider } from "@/lib/i18n/lang";
import { governmentMapText } from "@/lib/i18n/vote-map-government";
import { historicalElections, historicalPlaces } from "@/lib/votemap-data";

/** An English-style decimal in the page's text or labels; styles, drawings and addresses may hold them. */
const english = (html: string) =>
  html.replace(/<(?:style|script)[\s\S]*?<\/(?:style|script)>/g, "").match(/(?:aria-label|title)="[^"]*\d\.\d[^"]*"|>[^<]*\d\.\d[^<]*</g) ?? [];

describe("German and French figures in shared components", () => {
  for (const [lang, seats] of [["de", "22,5"], ["fr", "22,5"], ["en", "22.5"]] as const)
    it(`${lang}: the seat grid names a decimal the local way`, () => {
      const html = renderToStaticMarkup(createElement(SeatGrid, { lang, segments: [{ id: "x", label: "X", seats: 22.5, color: "#000", href: "/x" }] as never }));
      expect(html).toContain(seats);
    });
  for (const lang of ["de", "fr"] as const)
    it(`${lang}: the average widget has no English-style decimal`, async () => {
      expect(english(renderToStaticMarkup(await EmbedPage({ kind: "average", lang })))).toEqual([]);
    });
  // The 2026 town results load in the browser, so 2022 stands in for both years, with every count doubled in the second.
  for (const lang of ["de", "fr"] as const)
    it(`${lang}: the two maps of change write vote counts the local way`, () => {
      const then = historicalElections[4], now = { ...then, rows: then.rows.map((r) => r.map((n, i) => (i ? n * 2 : n))) };
      const shared = { then, now, places: historicalPlaces, g: governmentMapText(lang), view: { x: 0, y: 0, w: 1, h: 2 }, westBank: "", land: "", onPick: () => {} };
      for (const map of [createElement(ChangeMap, { ...shared, town: "" }), createElement(SideMaps, shared)]) {
        const html = renderToStaticMarkup(createElement(LangProvider, { lang }, map)), text = html.replace(/<[^>]+>/g, "|");
        expect(text).toMatch(lang === "de" ? /\d\.\d{3}/ : /\d\u202f\d{3}/);
        expect(text).not.toMatch(/\d,\d{3}/);
      }
    });
});
