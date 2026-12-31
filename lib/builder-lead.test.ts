import { expect, it } from "vitest";
import "./i18n/fr/register";
import { budgetAhead, LEAD_META } from "./builder-lead";
import { metaOn, PAGE_META, pageMeta } from "./page-meta";

it("asks whether the government survives until the budget's last day, then asks its usual question again", () => {
  expect(budgetAhead("2026-12-31")).toBe("2027-05-09");
  expect(budgetAhead("2027-05-09")).toBe("2027-05-09");
  expect(budgetAhead("2027-05-10")).toBeUndefined();
  expect(metaOn("/coalition-builder", "2027-01-15")).toBe(LEAD_META);
  expect(metaOn("/coalition-builder", "2027-05-10")).toBe(PAGE_META["/coalition-builder"]);
  expect(pageMeta("/coalition-builder", "fr", "2027-01-15").title).toContain("ce gouvernement peut-il survivre");
});
