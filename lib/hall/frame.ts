import type { Lang } from "@/lib/i18n";
import { hallData } from "./build";
import { findMoment, momentWords } from "./moments";
import type { HallWords } from "./words";

/** The words that arrive in the page itself; the rest come with the record (app/api/hall). */
const FRAME = ["floor", "time", "past", "today", "maybe", "hint", "pick", "why", "whyLong", "close", "details", "about", "full", "failed", "again", "send"] as const;

/** What the page says before the 120 seats have loaded, opened on a moment or, without one, on today. */
export function hallFrame(lang: Lang, today: string, moment?: string) {
  const data = hallData(lang, today), at = (moment && findMoment(data, moment)) || { stop: data.stops.find((x) => x.id === "now")!, issue: null, signed: false, branch: 0 };
  return { first: { ...momentWords(data, at), era: at.stop.era }, words: Object.fromEntries(FRAME.map((k) => [k, data.words[k]])) as Pick<HallWords, (typeof FRAME)[number]> };
}
