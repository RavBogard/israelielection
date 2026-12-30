import { docOf, type Ref } from "@/lib/coalition-agreements";
import type { Lang } from "@/lib/i18n";
import { pageText } from "@/lib/i18n/page-text";

/** A left-to-right mark after each Hebrew letter keeps "5(א)–(ב)" in reading order. */
const ltrClause = (n: string) => n.replace(/[\u05d0-\u05ea]+/g, "$&\u200e");

/** "Main agreement 12(ז)", linked to the Hebrew document. */
export default function ClauseLinks({ refs, lang }: { refs: Ref[]; lang: Lang }) {
  const t = pageText(lang);
  return <>{refs.map((r, i) => <span key={r.doc + r.n}>{i > 0 && "; "}<a href={docOf(r.doc).url}>{t(docOf(r.doc).short)}</a> <bdi dir="ltr">{ltrClause(r.n)}</bdi></span>)}</>;
}
