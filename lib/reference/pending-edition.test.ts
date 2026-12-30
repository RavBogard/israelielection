import { describe, expect, it, vi } from "vitest";

// Every reference page is translated today, so this takes two editions out of the ledger to
// check what readers and search engines get while a translation is missing or being redone.
vi.mock("./published-translations.json", async (original) => {
  const { default: ledger } = await original<{
    default: { documents: { id: string; lang: string; publishedAt: string }[] };
  }>();
  return {
    default: {
      ...ledger,
      documents: ledger.documents
        .filter((d) => !(d.id === "issues:courts" && d.lang === "fa"))
        .map((d) =>
          d.id === "issues:courts" && d.lang === "de"
            ? { ...d, publishedAt: "2026-12-01T00:00:00.000Z" }
            : d,
        ),
    },
  };
});

const { translatedReference } = await import("./catalog");
const { alternates } = await import("../canonical");
const { referenceMetadata } = await import("./metadata");

const announced = (a: unknown) =>
  Object.keys((a as { languages?: object }).languages ?? {}).sort();
const ready = ["ar", "en", "fr", "he", "x-default", "zh"];

describe("a reference page whose translation is missing or from before the redo", () => {
  it.each(["fa", "de"] as const)("keeps the %s page out of search engines", (lang) => {
    expect(translatedReference("/issues/courts", lang)?.state).not.toBe("ready");
    const metadata = referenceMetadata("/issues/courts", lang);
    expect(metadata.robots).toEqual({ index: false, follow: true });
    expect(announced(metadata.alternates)).toEqual(ready);
  });
  it("does not announce it as an edition of the English page", () => {
    expect(announced(alternates("/issues/courts"))).toEqual(ready);
  });
});
