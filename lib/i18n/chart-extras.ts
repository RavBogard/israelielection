import { allCharts, type Chart } from "@/lib/articles";
import { barRefs, formOf, pairs, sparks } from "@/lib/chart-form";
import type { Lang } from "./index";
import ar from "./chart-extras/ar.json";
import de from "./chart-extras/de.json";
import fa from "./chart-extras/fa.json";
import fr from "./chart-extras/fr.json";
import he from "./chart-extras/he.json";
import zh from "./chart-extras/zh.json";

/**
 * Words a chart prints that are not among its labels in lib/reference/widget-manifest.json: its
 * source, date and sample lines, and the names the drawings take out of longer labels ("Likud" from
 * "Likud 26.5%"). Keyed by the exact English; chart-extras.test.ts lists what an edition lacks.
 */
export const CHART_EXTRAS: Partial<Record<Lang, Record<string, string>>> = { he, ar, fa, de, fr, zh };

const words = (s: string | undefined): s is string => !!s && /\p{L}/u.test(s);

/** The English of every such string in one chart. */
export function chartExtras(c: Chart): string[] {
  const out: (string | undefined)[] = [c.source, c.date, c.sample];
  for (const r of c.rows) if (r.source) out.push(r.source, r.date);
  const form = formOf(c);
  if (form === "sparks") for (const r of sparks(c).rows) for (const l of r.labels) out.push(l.list);
  if (form === "pairs") {
    const p = pairs(c);
    out.push(...p.series, ...p.panels.map((x) => x.title));
  }
  if (c.kind === "bars")
    for (const f of barRefs(c, (r) => r.display ?? `${r.value}${c.unit === "%" ? "%" : c.unit ? ` ${c.unit}` : ""}`).refs) out.push(f.label);
  return [...new Set(out.filter(words))];
}
export const allChartExtras = () => [...new Set(Object.values(allCharts()).flatMap(chartExtras))];
