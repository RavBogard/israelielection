import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { changed, folded, key } from "../scripts/indexnow/submit.mjs";
import { FOLDS } from "./folds";

const entry = (path: string, date?: string) => `<url>\n<loc>https://www.israelvotes.org${path}</loc>${date ? `<lastmod>${date}T12:00:00.000Z</lastmod>` : ""}\n</url>`;
it("sends the pages dated since a day, or every page, and nothing from another site", () => {
  const xml = entry("/new", "2026-12-31") + entry("/old", "2026-12-01") + entry("/undated") + entry("/parliament/x", "2026-12-31") + "<url><loc>https://example.com/</loc><lastmod>2026-12-31</lastmod></url>";
  expect(changed(xml, "2026-12-30")).toEqual(["https://www.israelvotes.org/new"]);
  expect(changed(xml, null)).toHaveLength(4);
});
it("has a key file that holds its own name, and reads every folded address", () => {
  expect(readFileSync(`public/${key()}.txt`, "utf8")).toBe(key());
  expect(folded()).toEqual(Object.keys(FOLDS).map((p) => `https://www.israelvotes.org${p}`));
});
