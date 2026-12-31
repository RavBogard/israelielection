import { ui } from "./i18n/ui";
import type { CountSummary } from "@/app/api/count/route";
import { shortDate } from "./format";
import { editionPath, type Lang } from "./i18n";
import { pollsterText } from "./i18n/overlay-text";
import { blocTotals, seatFigure } from "./polls";
import { exitRows } from "./results-phase";
import type { BlocId, Party, Poll } from "./types";

export type NavFactInput = { newestPoll?: string; newestSummary?: string };

/** A live line under a menu group, only where it changes: Government carries the newest weekly summary's date, Elections and polls the newest poll's. */
export function navFacts(i: NavFactInput, lang: Lang = "en"): Record<string, string> {
  const [poll, summary] = lang === "he" ? ["סקר", "סיכום"] : [ui(lang, "poll"), ui(lang, "summary")];
  const dated = (word: string, date: string) => { const t = `${word} ${shortDate(date, lang)}`; return t[0].toUpperCase() + t.slice(1); };
  return {
    ...(i.newestSummary && { government: dated(summary, i.newestSummary) }),
    ...(i.newestPoll && { elections: dated(poll, i.newestPoll) }),
  };
}

/** The masthead's seat meter: a figure, the words after it, the bloc seats for the bar, and where it links. */
export type Meter = { href: string; value: string | null; text: string; seats: Record<BlocId, number> | null; hatch?: boolean };
export type ExitMeter = { pollster: string; seats: Record<BlocId, number> };

/** Before close: the Netanyahu bloc in the average, dated by the newest poll in it. */
export const averageMeter = (seats: Record<BlocId, number>, date: string, lang: Lang = "en"): Meter =>
  lang === "he"
    ? { href: editionPath("/polls", "he")!, value: seatFigure(seats.net), text: `גוש נתניהו, ממוצע ${shortDate(date, "he")}`, seats }
    : { href: editionPath("/polls", lang)!, value: seatFigure(seats.net), text: ui(lang, "Netanyahu bloc, average {0}", shortDate(date, lang)), seats };

/** The first channel's exit poll on the night (Kan 11, then Channel 12, then Channel 13), as bloc seats. */
export function firstExit(polls: Poll[], parties: Party[]): ExitMeter | null {
  const row = exitRows(polls).find((r) => r.poll);
  return row?.poll ? { pollster: row.pollster, seats: blocTotals(row.poll, parties) } : null;
}

/**
 * After close the meter follows the night, in the strip's words: an exit poll (or "Polls have closed" until
 * one is entered), then the early count, then the count. Null before close, when the average stands.
 */
export function nightMeter(closed: boolean, summary: CountSummary | null, exit: ExitMeter | null, lang: Lang = "en"): Meter | null {
  if (!closed) return null;
  if (lang === "he") {
    if (summary?.state === "open") {
      const seats = Object.fromEntries(summary.blocs.map((b) => [b.id, b.seats])) as Record<BlocId, number>;
      const what = summary.freshness === "stale" ? "ספירה שמורה (לא מעודכנת)" : summary.phase === "early" ? "תוצאות אמת ראשונות" : "הספירה עד כה";
      return { href: "/he/results", value: String(seats.net ?? 0), text: `גוש נתניהו, ${what}`, seats, hatch: summary.phase === "early" };
    }
    if (exit) return { href: "/he/results", value: String(exit.seats.net), text: `גוש נתניהו, מדגם ${pollsterText(exit.pollster, "he").text}`, seats: exit.seats };
    return { href: "/he/results", value: null, text: "הקלפיות נסגרו", seats: null };
  }
  if (summary?.state === "open") {
    const seats = Object.fromEntries(summary.blocs.map((b) => [b.id, b.seats])) as Record<BlocId, number>;
    const what = summary.freshness === "stale" ? ui(lang, "saved count (stale)") : summary.phase === "early" ? ui(lang, "early count") : ui(lang, "count so far");
    return { href: editionPath("/results", lang)!, value: String(seats.net ?? 0), text: ui(lang, "Netanyahu bloc, {0}", what), seats, hatch: summary.phase === "early" };
  }
  if (exit) return { href: editionPath("/results", lang)!, value: String(exit.seats.net), text: ui(lang, "Netanyahu bloc, {0} exit poll", pollsterText(exit.pollster, lang).text), seats: exit.seats };
  return { href: editionPath("/results", lang)!, value: null, text: ui(lang, "Polls have closed"), seats: null };
}

/** Cut at a word boundary, with an ellipsis, for one-line captions. */
export const clip = (s: string, max: number) => (s.length <= max ? s : `${s.slice(0, max - 1).replace(/[\s,;:]+\S*$/, "")}…`);
