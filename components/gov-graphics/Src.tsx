import type { GovSource } from "@/lib/government-in-office";
import { mediumDate } from "@/lib/format";
import type { Lang } from "@/lib/i18n";
import { GOV_GRAPHICS } from "@/lib/i18n/gov-graphics";

/** A figure's dated source line. Source names stay as published, so they are marked English and isolated in right-to-left editions. */
export default function Src({ list, lang }: { list: GovSource[]; lang: Lang }) {
  const unique = [...new Map(list.map((s) => [s.url, s])).values()];
  return (
    <p className="fig-src">
      {GOV_GRAPHICS[lang].sources}: {unique.map((s, i) => (
        <span key={s.url}>{i > 0 && "; "}<a href={s.url} hrefLang={lang === "en" ? undefined : "en"}><bdi lang="en">{s.name}</bdi></a>{s.date && <>, {mediumDate(s.date, lang)}</>}</span>
      ))}
    </p>
  );
}
