import { expect, it } from "vitest";
import { numericTokens } from "@/lib/reference/numeric.mjs";
import { allChartExtras, CHART_EXTRAS } from "./chart-extras";

const needed = allChartExtras();
it.each(Object.entries(CHART_EXTRAS))("%s prints every chart source, date and derived name, with its numbers", (lang, text) => {
  expect(needed.filter((s) => !text[s])).toEqual([]);
  expect(needed.filter((s) => JSON.stringify(numericTokens(s)) !== JSON.stringify(numericTokens(text[s] ?? "", lang)))).toEqual([]);
  expect(Object.keys(text).filter((s) => !needed.includes(s)), "translations nothing uses").toEqual([]);
});
