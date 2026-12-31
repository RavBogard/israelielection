import ownWordsJson from "@/data/own-words.json";
import { mediumDate } from "./format";
import type { GovSource } from "./government-in-office";
import type { Lang } from "./i18n";

type Said = { quote: string; who: string; role: string; source: GovSource & { date: string } };
export type OwnPair = { id: string; on: string[]; call: string | null; approved: string | null; ask: string; for: Said; against: Said };
export const ownPairs = ownWordsJson.pairs as OwnPair[];
/** One side as the page shows it. */
export type Voice = { side: "For" | "Against"; quote: string; who: string; role: string; source: string; url: string };
export type OwnWords = { ask: string; voices: [Voice, Voice] };

const voice = (side: Voice["side"], s: Said): Voice => ({ side, quote: s.quote, who: s.who, role: s.role, source: `${s.source.name}, ${mediumDate(s.source.date)}`, url: s.source.url });
/** Both sides of a question, for a stop, an issue or a vote to call. Null in the other editions, and until a person has approved the quotations. */
export function ownWords(match: (p: OwnPair) => boolean, lang: Lang = "en", pairs = ownPairs): OwnWords | null {
  const p = lang === "en" ? pairs.find((x) => x.approved && match(x)) : undefined;
  return p ? { ask: p.ask, voices: [voice("For", p.for), voice("Against", p.against)] } : null;
}
export const ownWordsOn = (id: string, lang: Lang, pairs = ownPairs) => ownWords((p) => p.on.includes(id), lang, pairs);
export const ownWordsForCall = (id: string, pairs = ownPairs) => ownWords((p) => p.call === id, "en", pairs);
