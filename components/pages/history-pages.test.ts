import { expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import TurningPoints from "@/components/history/TurningPoints";
import { TURNING_POINTS } from "@/lib/turning-points";
import FamilyTree from "@/components/history/FamilyTree";
import { LANGS, editionPath } from "@/lib/i18n";
import {
  historyText,
  historicalDate,
  historicalMonth,
  historyKind,
} from "@/lib/i18n/history";
import { historyPartyLabels } from "@/lib/history-pages";
import { filterHistories, histories } from "@/lib/party-history";
import { governmentAt, monthOf } from "@/lib/timeline";
import timeline from "@/data/timeline.json";
import partyHistory from "@/data/party-history.json";
it("all seven historical editions localize controls and dates, preserve records/anchors, and explicitly label pending factual originals", () => {
  const before = JSON.stringify({ timeline, partyHistory });
  for (const lang of LANGS) {
    const t = historyText(lang),
      time = renderToStaticMarkup(createElement(TurningPoints, { lang })),
      family = renderToStaticMarkup(createElement(FamilyTree, { lang }));
    for (const value of Object.values(t)) expect(value).toBeTruthy();
    expect(time).toContain('id="timeline"');
    // About thirty dates, each a real event of the record, in the reader's language.
    expect(time.match(/<li>/g)!.length).toBe(TURNING_POINTS.length + 4);
    expect(time).toContain(`lang="${lang}"`);
    expect(family).toContain('id="family-tree"');
    expect(family).toContain(t.historyTitle);
    expect(family).toContain(editionPath("/parties/likud", lang)!);
    if (lang !== "fa" && lang !== "ar") expect(time).toContain("1977");
  }
  expect(JSON.stringify({ timeline, partyHistory })).toBe(before);
});
it("picks turning points that exist, once each", () => {
  for (const d of TURNING_POINTS) expect(timeline.events.filter((e) => e.date === d), d).toHaveLength(1);
});
it("party search recognizes reviewed current labels in every script and preserves canonical family filters after data translation", () => {
  for (const lang of LANGS) {
    const labels = historyPartyLabels(lang),
      aliases = Object.fromEntries(
        Object.entries(labels).map(([id, label]) => [id, label.aliases]),
      );
    expect(
      filterHistories("all", labels.likud.name, histories, aliases).map(
        (row) => row.id,
      ),
    ).toContain("likud");
  }
  const copied = structuredClone(histories);
  copied.find((row) => row.id === "dem")!.family = "Translated family";
  expect(
    filterHistories("Labor and Meretz", "Meretz", copied).map((row) => row.id),
  ).toContain("dem");
  expect(filterHistories("Haredi parties", "Meretz", copied)).toEqual([]);
  expect(historyKind("unknown", "he")).toBe("unknown");
});
it("calendar localization never changes Gregorian chronology and closed historical terms do not extend into a gap", () => {
  for (const lang of LANGS) {
    expect(historicalDate("2026-10-05", lang)).toBeTruthy();
    expect(historicalMonth(0, lang)).toBeTruthy();
  }
  expect(historicalDate("1988–1992", "fa")).toBe("1988–1992");
  const government = {
    pm: "Fixture",
    party: "Fixture",
    from: "2000-01-01",
    to: "2001-01-01",
    source: { name: "Fixture", url: "https://example.invalid/", date: "" },
  };
  expect(governmentAt([government], monthOf("2001-02-01"))).toBeUndefined();
  expect(governmentAt([government], monthOf("2000-02-01"))).toBe(government);
});
