import { mediumDate } from "@/lib/format";
import type { Lang } from "@/lib/i18n";
import { sourceName } from "@/lib/i18n/page-text";

type Source = { name: string; date?: string | null; url: string };

/** One dated source: a translated description, or an outlet's published name set apart as English in right-to-left text. */
export function SourceLink({ s, lang }: { s: Source; lang: Lang }) {
  const name = sourceName(s.name, lang);
  return <><a href={s.url} hrefLang={name === null ? "en" : undefined}>{name ?? <bdi lang="en">{s.name}</bdi>}</a>{s.date && <>, {mediumDate(s.date, lang)}</>}</>;
}
/** Dated sources in a row, under or inside a statement. */
export function SourceItems({ list, lang }: { list: Source[]; lang: Lang }) {
  return <>{list.map((s, i) => <span key={s.url}>{i > 0 && "; "}<SourceLink s={s} lang={lang} /></span>)}</>;
}
export default function SourceList({ list, lang }: { list: Source[]; lang: Lang }) {
  return <p className="fig-src"><SourceItems list={list} lang={lang} /></p>;
}
