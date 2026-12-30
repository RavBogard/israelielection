/**
 * From the 2026 count to the government in office: a day-by-day record in data/timeline-26.json, kept apart from
 * data/timeline.json because the six translated timelines are tied to that file's exact text. The English timeline
 * merges the two; the other editions keep their translated record and link here.
 */
import data from "@/data/timeline-26.json";
import { currentElection } from "./political-record/elections";
import type { Election, EventKind, Government, Source, Timeline } from "./timeline";

type Src = { name: string; date: string | null; url: string };
export type RecentEvent = { date: string; title: string; text: string; kind: EventKind; source: Src; /** Also marked on the 1977-2026 track, which has room for only the turning points. */ scrubber?: boolean };
export type Phase = { id: string; label: string; from: string; /** null: still running. */ to: string | null };
export type Recent = {
  checked: string; electionId: string; phases: Phase[]; events: RecentEvent[];
  election: Omit<Election, "source" | "outcomeSource"> & { source: Src; outcomeSource: Src };
  government: Omit<Government, "source"> & { source: Src };
};
export const recent = data as Recent;
export const recentApplies = (r: Recent = recent) => r.electionId === currentElection().id;

const src = (s: Src): Source => ({ ...s, date: s.date ?? "" });

/**
 * The timeline with the finished election, the change of prime minister and every later event added. "Expected" steps
 * are dropped (the record says what happened), and so is the counting row.
 */
export function withRecent(t: Timeline, r: Recent = recent): Timeline {
  const { election: e, government: g } = r;
  return {
    checked: r.checked > t.checked ? r.checked : t.checked,
    elections: [...t.elections.filter((x) => x.knesset !== e.knesset), { ...e, source: src(e.source), outcomeSource: src(e.outcomeSource) }],
    governments: [...t.governments.map((x) => (x.to ? x : { ...x, to: g.from })), { ...g, source: src(g.source) }],
    events: [...t.events.filter((x) => !x.expected), ...r.events.map((x) => ({ date: x.date, title: x.title, text: x.text, kind: x.kind, source: src(x.source) }))],
  };
}

/** Only the turning points of the recent record, for the 1977-2026 track. */
export const turningPoints = (r: Recent = recent): Recent => ({ ...r, events: r.events.filter((e) => e.scrubber) });

const DAY = 86_400_000;
export const daysBetween = (from: string, to: string) => Math.round((Date.parse(`${to}T12:00:00Z`) - Date.parse(`${from}T12:00:00Z`)) / DAY);
