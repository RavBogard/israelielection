import linesJson from "@/data/american-lines.json";
import { docOf, type DocId } from "./coalition-agreements";
import { mediumDate } from "./format";
import type { Lang } from "./i18n";

type Line = { on: string[]; text: string; /** A heading on For Americans. */ topic?: string; /** Coalition agreements the line rests on. */ doc?: DocId[]; sources: { name: string; date?: string; url: string }[] };
export const americanLines = linesJson.lines as Line[];
/** What a moment of the 120 seats touches in the United States. */
export type AmericanLine = { text: string; src: [name: string, url: string][]; more: string };

/** The line for a stop or an issue. English only: it is written for American readers. */
export function americanLine(id: string, lang: Lang): AmericanLine | null {
  const l = lang === "en" ? americanLines.find((x) => x.on.includes(id)) : undefined;
  return l ? { text: l.text, more: `/american-lens${l.topic ? `#${l.topic}` : ""}`, src: [...(l.doc ?? []).map((d): [string, string] => [`${docOf(d).name} (Hebrew)`, docOf(d).url]), ...l.sources.map((s): [string, string] => [s.date ? `${s.name}, ${mediumDate(s.date)}` : s.name, s.url])] } : null;
}
