import { recent, type Recent } from "@/lib/timeline-26";
import type { Lang } from "./index";
import { pageText, sourceName } from "./page-text";

/** The record since the 2026 vote in an edition, for merging into that edition's translated timeline. Outlets keep their published names. */
export function recentIn(lang: Lang): Recent {
  const t = pageText(lang), { election: e, government: g } = recent;
  const src = <S extends { name: string }>(s: S): S => ({ ...s, name: sourceName(s.name, lang) ?? s.name });
  return {
    ...recent,
    election: { ...e, first: e.first && { ...e.first, list: t(e.first.list) }, second: e.second && { ...e.second, list: t(e.second.list) }, outcome: t(e.outcome!), source: src(e.source), outcomeSource: src(e.outcomeSource) },
    government: { ...g, pm: t(g.pm), source: src(g.source) },
    events: recent.events.map((x) => ({ ...x, title: t(x.title), text: t(x.text), source: src(x.source) })),
  };
}
