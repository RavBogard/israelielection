import { describe, expect, it } from "vitest";
import abroad from "@/data/abroad.json";
import { americanLine, americanLines } from "./american-lines";
import { hallData } from "./hall/build";

describe("if you're American", () => {
  const D = hallData("en", "2026-12-31"), places = [...D.stops.map((s) => s.id), ...D.issues.map((i) => i.id)], on = americanLines.flatMap((l) => l.on);
  it("puts one short, sourced line on a place that exists", () => {
    for (const id of on) expect(places).toContain(id);
    expect(new Set(on).size).toBe(on.length);
    for (const id of on) { const l = americanLine(id, "en")!; expect(l.text.length, l.text).toBeLessThanOrEqual(200); expect(l.src.length, l.text).toBeGreaterThan(0); }
  });
  it("leads on to a heading that is there", () => { for (const l of americanLines) if (l.topic) expect(abroad.topics.map((t) => t.id)).toContain(l.topic); });
  it("leaves today, the home page's own view, and the other editions as they are", () => { expect(americanLine("now", "en")).toBeNull(); expect(americanLine("v2021", "he")).toBeNull(); });
});
