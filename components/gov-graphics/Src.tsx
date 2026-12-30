import { SourceItems } from "@/components/SourceList";
import type { GovSource } from "@/lib/government-in-office";
import type { Lang } from "@/lib/i18n";
import { GOV_GRAPHICS } from "@/lib/i18n/gov-graphics";

/** A figure's dated source line, each source once. */
export default function Src({ list, lang }: { list: GovSource[]; lang: Lang }) {
  const unique = [...new Map(list.map((s) => [s.url, s])).values()];
  return <p className="fig-src">{GOV_GRAPHICS[lang].sources}: <SourceItems list={unique} lang={lang} /></p>;
}
