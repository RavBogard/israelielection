import { seatContextForRender } from "@/lib/seat-context-server";
import { contextToPoll } from "@/lib/seat-context";
import { afterEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import ForecastPage from "./ForecastPage";
import { LangProvider } from "@/lib/i18n/lang";
import { forecast, forecastPoll } from "@/lib/forecast";
import { blocTotals } from "@/lib/polls";
import { parties } from "@/lib/data";
import FORECAST from "@/lib/i18n/forecast";

const totals = blocTotals(forecastPoll, parties);
const cellText = (row: string) => [...row.matchAll(/<td\b[^>]*>(.*?)<\/td>/g)].map((m) => m[1].replace(/<[^>]+>/g, ""));
afterEach(() => vi.unstubAllEnvs());

describe.each(["en", "he", "ar", "fa", "de", "fr", "zh"] as const)("%s forecast display", (lang) => {
  it("shows party totals as the forecast, with the bloc median explicitly separate", async () => {
    const html = renderToStaticMarkup(createElement(LangProvider, { lang }, await ForecastPage({ lang })));
    const table = html.slice(html.indexOf('id="fc-pred"')).match(/<table\b[^>]*>[\s\S]*?<\/table>/)![0];
    const rows = [...table.matchAll(/<tr\b[^>]*>[\s\S]*?<\/tr>/g)].map((m) => m[0]);
    expect(table).toContain(FORECAST[lang].prediction.cols.median);
    const opposition = rows.find((r) => r.includes("var(--b-opp)"))!;
    expect(cellText(opposition).slice(0, 2)).toEqual([String(totals.opp), String(forecast.blocs.opp.median)]);
    const headlineTotal = rows.slice(1).reduce((sum, row) => sum + Number(cellText(row)[0]), 0);
    expect(headlineTotal).toBe(120);
    const bar = html.match(/class="sb-seg pn-seg pn-seg-opp"[^>]*>[\s\S]*?<\/span>/)![0];
    expect(bar).toContain(`<b>${totals.opp}</b>`);
    const tables = [...html.matchAll(/<table\b[^>]*>[\s\S]*?<\/table>/g)];
    const history = tables.at(-1)![0];
    const lastRow = [...history.matchAll(/<tr\b[^>]*>[\s\S]*?<\/tr>/g)].at(-1)![0];
    expect(cellText(lastRow).slice(1, 5)).toEqual([totals.net, totals.opp, totals.arab, totals.mid].map(String));
  });
});

it("renders the shared coherent allocation on home and preserves the forecast party totals", async () => {
  vi.stubEnv("NODE_ENV", "development");vi.stubEnv("ELECTION_LIFECYCLE_ENABLED","false");
  vi.stubEnv("RESULTS_NOW", "2026-10-25T12:00:00+02:00");
  const { default: HomePage } = await import("./HomePage");
  const context=await seatContextForRender();expect(context).not.toBeNull();
  const page = await HomePage({ lang: "en", revalidate: 60 });
  const html = renderToStaticMarkup(createElement(LangProvider, { lang: "en" }, page));
  expect(html).toContain(`data-seat-revision="${context!.revision}"`);
  const visibleSeats=[...html.matchAll(/class="race-value">(\d+)/g)].map(match=>Number(match[1]));
  expect(visibleSeats.reduce((sum,n)=>sum+n,0)).toBe(120);
  const current=blocTotals(contextToPoll(context!),parties);
  expect(current.opp).toBe(totals.opp);
  expect(61-current.opp).toBe(61-totals.opp);
  expect(html).toContain("home-mosaic");
  expect((html.match(/data-cell=/g)??[])).toHaveLength(120);
  expect(html).not.toContain("Current seat context");
});

it("drops the saved campaign forecast from the home hero once polls close", async () => {
  vi.stubEnv("NODE_ENV", "development");vi.stubEnv("ELECTION_LIFECYCLE_ENABLED","false");
  vi.stubEnv("RESULTS_NOW", "2026-10-27T23:30:00+02:00");
  vi.resetModules();
  const { default: HomePage } = await import("./HomePage");
  const html = renderToStaticMarkup(createElement(LangProvider, { lang: "en" }, await HomePage({ lang: "en", revalidate: 60 })));
  expect(html).not.toContain(">Election forecast<small>");
  expect(html).toContain("Exit polls<small>");
});
