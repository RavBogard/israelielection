import { readFileSync } from "node:fs";
import { sourceRevision } from "./source.mjs";
import { CHART_EXTRAS } from "@/lib/i18n/chart-extras";
import widgetSources from "./widget-manifest.json";
import toolSources from "./tool-manifest.json";
import source from "./source-manifest.json";
import published from "./published-translations.json";
import type { SourceDocument, TranslationDocument } from "./translations";
import { selectTranslation } from "./translations";
import { appliedToolEdition } from "./tool-copy";
import type { Lang } from "@/lib/i18n";
export const referenceDocuments = source.documents as SourceDocument[];
export const sourceForPath = (path: string) =>
  referenceDocuments.find((s) => s.path === path) ?? null;
/**
 * The first translations of the guides, issue pages and community pages were poor in these
 * editions, so a page shows the pending note and the English link until its new translation,
 * published after this date, is in.
 */
const REDOING: Lang[] = ["ar", "fa", "de", "fr", "zh"],
  REDONE_SINCE = "2026-12-30T15:00:00.000Z";
const translations = (published.documents as TranslationDocument[]).filter(
  (t) =>
    t.id === "about" ||
    !REDOING.includes(t.lang) ||
    !referenceDocuments.some((d) => d.id === t.id) ||
    t.publishedAt > REDONE_SINCE,
);
export const translatedReference = (path: string, lang: Lang) => {
  const doc = sourceForPath(path);
  return doc ? selectTranslation(doc, lang, translations) : null;
};
export const widgetDocuments = widgetSources.documents as SourceDocument[];
export const toolDocuments = toolSources.documents as SourceDocument[];
export const generationDocuments = [
  ...referenceDocuments,
  ...widgetDocuments,
  ...toolDocuments,
];
export function toolTextEdition(id: string, lang: Lang) {
  const source = toolDocuments.find((d) => d.id === id);
  if (!source) return null;
  try {
    if (sourceRevision(readFileSync(source.file)) !== source.revision)
      return { state: "pending" as const, source };
  } catch {
    return { state: "pending" as const, source };
  }
  return selectTranslation(
    source,
    lang,
    published.documents as TranslationDocument[],
  );
}
export function translatedTool<T>(id: string, lang: Lang, original: T) {
  const edition = toolTextEdition(id, lang);
  if (edition?.state === "ready")
    return appliedToolEdition(
      original,
      edition.source,
      edition.translation.blocks,
      lang,
    );
  return {
    data: original,
    state: edition?.state ?? "pending",
    contentLang: "en" as const,
  };
}
export function chartLabelEdition(chartId: string, lang: Lang) {
  const source = widgetDocuments.find(
    (d) => d.id === "charts:" + chartId.split(".")[0],
  );
  if (!source) return null;
  try {
    if (sourceRevision(readFileSync(source.file)) !== source.revision)
      return { state: "pending" as const, source };
  } catch {
    return { state: "pending" as const, source };
  }
  const selected = selectTranslation(
    source,
    lang,
    published.documents as TranslationDocument[],
  );
  if (selected.state !== "ready") return selected;
  const labels = Object.fromEntries(
    source.blocks.flatMap((b, i) =>
      b.field?.startsWith(chartId.split(".").slice(1).join(".") + ".")
        ? [[b.text, selected.translation.blocks[i].text]]
        : [],
    ),
  );
  return { ...selected, labels: { ...CHART_EXTRAS[lang], ...labels } };
}
