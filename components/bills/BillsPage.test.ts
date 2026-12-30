import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import data from "@/data/bills.json";
import { promises } from "@/lib/coalition-agreements";
import { votes } from "@/lib/knesset";
import BillsPage from "./BillsPage";

const html = renderToStaticMarkup(createElement(BillsPage, {}));
type Vote = { date: string; for?: number; against?: number; vote?: number };
const cast = (b: (typeof data.bills)[number]) => ["early", "first", "final"].flatMap((s) => { const v = (b.votes as Record<string, Vote>)[s]; return v ? [{ stage: s, ...v }] : []; });

describe("the bills that matter", () => {
  it("lists every bill once, with a section, a source and votes in date order", () => {
    for (const b of data.bills) {
      expect(data.groups.map((g) => g.id)).toContain(b.group);
      expect(html).toContain(`href="#${b.id}"`);
      expect(html).toContain(`<h3 id="${b.id}"`);
      expect(b.sources.length).toBeGreaterThan(0);
      for (const s of b.sources) expect((s.date ?? "") <= data.checked, s.url).toBe(true);
      const dates = cast(b).map((v) => v.date);
      expect(dates).toEqual([...dates].sort());
      expect(cast(b).some((v) => v.stage === "final"), b.id).toBe(b.group === "law");
    }
  });
  it("takes a count from the Knesset's roll call wherever the site has one, on the same day", () => {
    for (const v of data.bills.flatMap(cast)) {
      if (!v.vote) { expect(votes.some((r) => /^(final|first)$/.test(r.kind) && r.at.slice(0, 10) === v.date), v.date).toBe(false); continue; }
      const r = votes.find((x) => x.id === v.vote)!;
      expect(r.at.slice(0, 10)).toBe(v.date);
      expect(html).toContain(`${r.for.length}–${r.against.length}`);
    }
  });
  it("shows promises that are still open", () => {
    // When one is kept, or its bill reaches the Knesset, move it into the bills above.
    for (const id of data.promised) expect(["none", "begun", "partly"]).toContain(promises.find((p) => p.id === id)?.grade);
  });
});
