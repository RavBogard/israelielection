import callsJson from "@/data/calls.json";
import { factionName } from "@/components/gov-graphics/names";
import { mediumDate } from "./format";
import { governmentInOffice as g, type GovSource } from "./government-in-office";
import { endings } from "./government-endings";
import type { Lang } from "./i18n";
import { pageText } from "./i18n/page-text";
import { hallData } from "./hall/build";
import { COLOR, ORDER } from "./hall/colors";
import { castOf, members, votes, voteUrl } from "./knesset";
import type { Side } from "./seat-sides";

/** The votes a reader can call. The page never says how likely anything is, and no count of readers' calls is kept anywhere. */
type Call = { id: string; date: string; vote: number | null; lapsed: string | null; units: string[]; title: string; short: string; what: string; pass: string; fail: string; none: string; after: string };
/** The editions that take calls. */
export const CALL_LANGS: readonly Lang[] = ["en", "he"];
export const calls = callsJson.calls as Call[];
export type CallView = Omit<Call, "date" | "vote"> & {
  by: string; date: string; /** No more calls: the vote is over, or its last day has passed. */ closed: boolean; sources: GovSource[];
  parties: { id: string; name: string; seats: number; color: string }[]; seats: string[];
  /** How each party voted on the government's first day: where every call starts. */ start: Record<string, Side>;
  /** What happened, seat by seat in the order of `seats`. */ result: null | { when: string; url: string; sides: Side[] };
};
const SIDE = { for: "for", against: "against", abstain: "out" } as const;

export function callView(id: string, today: string, lang: Lang = "en"): CallView | null {
  const found = calls.find((x) => x.id === id);
  if (!found) return null;
  const t = pageText(lang), c = { ...found, title: t(found.title), what: t(found.what), pass: t(found.pass), fail: t(found.fail), none: t(found.none), after: t(found.after) };
  const due = g.dates.find((d) => d.id === c.date)!, D = hallData(lang, today), v = c.vote == null ? null : votes.find((x) => x.id === c.vote)!;
  const now = D.stops.find((s) => s.kind === "now")!.seats!, unit = (m: string | null, p: string) => (m && D.rebels.includes(m) ? "rebels" : p), at = (u: string) => (u === "rebels" ? 5.5 : ORDER.indexOf(u));
  const line = now.map(([, m, p]) => ({ m, u: unit(m, p), p })).sort((a, b) => at(a.u) - at(b.u));
  const name = (u: string) => (u === "rebels" ? t("Four who broke with the coalition on its first day") : factionName(u, lang));
  return {
    ...c, by: mediumDate(due.date, lang), date: due.date, closed: !!v || !!c.lapsed || today > due.date, sources: [due.source, ...(c.id === "budget" ? endings.deadline.sources.slice(0, 1) : [])],
    parties: [...new Set(line.map((x) => x.u))].map((u) => ({ id: u, name: name(u), seats: line.filter((x) => x.u === u).length, color: u === "rebels" ? COLOR.none : COLOR[u] })),
    seats: line.map((x) => x.u), start: Object.fromEntries(Object.entries(D.base.budget).map(([u, s]) => [u, SIDE[s]])),
    result: v && { when: mediumDate(v.at.slice(0, 10), lang), url: voteUrl(v.id), sides: line.map(({ m }): Side => { const x = m && (castOf(v, +m) ?? heirs(+m).map((h) => castOf(v, h)).find(Boolean)); return x === "for" || x === "against" ? x : "out"; }) },
  };
}
/** Whoever held this seat before: a vote from an earlier day may be on record under their name. */
const heirs = (id: number): number[] => { const was = members.find((m) => m.id === id)?.replaced; return was ? [was, ...heirs(was)] : []; };
export const seatColors = (v: CallView) => v.seats.map((u) => v.parties.find((p) => p.id === u)!.color);
