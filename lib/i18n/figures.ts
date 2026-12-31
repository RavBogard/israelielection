import type { Lang } from "./index";

/**
 * A figure written the English way ("52.4", "92,000", "3.25%") as German and French readers write it:
 * "52,4" and "92.000" in German, "52,4" and "92 000" (narrow no-break space, also before %) in French.
 * The other editions keep the English form. For text on the page only: never pass a CSS width or an SVG path.
 */
export function localFigure(text: string, lang: Lang = "en"): string {
  if (lang !== "de" && lang !== "fr") return text;
  const swapped = text.replace(/[.,](?=\d)/g, (c) => (c === "." ? "," : lang === "de" ? "." : "\u202f"));
  return lang === "fr" ? swapped.replace(/(\d)%/g, "$1\u202f%") : swapped;
}
