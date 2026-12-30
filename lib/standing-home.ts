import type { ElectionLifecycleSnapshot, PoliticalEvent, SourceRef } from "./election-lifecycle/types";
import { governmentInOffice, stepState, type GovernmentInOffice, type Role } from "./government-in-office";
import { blocOfList } from "./outgoing-seats";

/**
 * The standing-reference home (Daniel, 2026-10-28): once a government is sworn in, the home page stops being the
 * count and becomes the reference for the next election. Two records can show that: the lifecycle record, whose
 * `formationState === "governing"` needs a confirmed `government_formed` event from a Knesset source
 * (lib/election-lifecycle/events.ts), and the hand-checked data/government-in-office.json (Daniel, 2026-12-30).
 * `standingGovernment` picks between them; neither rests on elapsed time or seat totals.
 */
export type SwornGovernment = {
  /** The prime minister as the Knesset record names them. */
  person: string;
  /** The swearing-in, as the record dates it. */
  swornAt: string;
  /** The coalition's lists, each with official seats. */
  coalition: string[];
  coalitionSeats: number;
  /** Official seats for every list in the house. */
  seats: Record<string, number>;
  sources: SourceRef[];
  event: PoliticalEvent;
};

/**
 * The sworn-in government, or null while none is on the record. Coalition lists are the event's own lists; when the
 * event names none, the lists that confirmed a cabinet seat in the same person's proposal. Seats must be official.
 */
export function swornGovernment(snapshot: ElectionLifecycleSnapshot | null | undefined): SwornGovernment | null {
  if (!snapshot) return null;
  const p = snapshot.politics, ctx = snapshot.seatContext;
  if (p.formationState !== "governing" || p.status !== "formed" || ctx.seatStatus !== "official") return null;
  const event = p.events.filter((e) => e.type === "government_formed" && e.status === "confirmed").at(-1);
  if (!event?.person || !event.sources.length) return null;
  const seats = Object.fromEntries(Object.entries(ctx.pointSeats).filter(([, n]) => n > 0));
  const cabinet = p.proposals.find((x) => x.person === event.person)?.decisions.filter((d) => d.decision === "cabinet").map((d) => d.partyId) ?? [];
  const coalition = [...new Set(event.partyIds.length ? event.partyIds : cabinet)].filter((id) => seats[id] > 0);
  if (!coalition.length) return null;
  const coalitionSeats = coalition.reduce((a, id) => a + seats[id], 0);
  return { person: event.person, swornAt: event.effectiveAt, coalition, coalitionSeats, seats, sources: event.sources, event };
}

export type StandingList = { id: string; name: string; seats: number; bloc: string; role: Role; profiled: boolean };
/** What the standing home shows, from either record. */
export type StandingGovernment = {
  person: string;
  /** The swearing-in's calendar day in Israel. */
  sworn: string;
  lists: StandingList[];
  /** Where the swearing-in is recorded; `name` is null for the Knesset's own record. */
  source: { name: string | null; url: string } | null;
  /** The day a person last checked the record; null for the automatic one. */
  checked: string | null;
  /** The last day to pass the budget, while it is still ahead. */
  budget: { date: string; source: { name: string; url: string } } | null;
};

const israelDay = (at: string | number) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jerusalem", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(at));

export function fromLifecycle(g: SwornGovernment, snapshot: ElectionLifecycleSnapshot): StandingGovernment {
  const named = new Map(snapshot.seatContext.parties.map((p) => [p.id, p])), inGov = new Set(g.coalition);
  return {
    person: g.person, sworn: israelDay(g.swornAt), checked: null, budget: null,
    source: g.sources[0] ? { name: null, url: g.sources[0].url } : null,
    lists: Object.entries(g.seats).map(([id, seats]) => {
      const p = named.get(id);
      return { id, seats, name: p?.label ?? id, bloc: p?.bloc ?? blocOfList[id] ?? "other", role: inGov.has(id) ? "coalition" : "opposition", profiled: p?.profiled !== false };
    }),
  };
}

export function fromHandRecord(g: GovernmentInOffice, today: string): StandingGovernment {
  const budget = g.dates.find((d) => d.id === "budget");
  return {
    person: g.pm, sworn: g.sworn, checked: g.checked, source: { name: g.vote.source.name, url: g.vote.source.url },
    budget: budget && stepState(budget, today) === "ahead" ? { date: budget.date, source: budget.source } : null,
    // A faction that split from its list has no party page of its own.
    lists: g.factions.map(({ id, name, seats, bloc, role, partyId }) => ({ id, name, seats, bloc, role, profiled: partyId === id })),
  };
}

/**
 * The government the home page leads with, or null while none is in office. The hand-checked record wins, because it
 * carries today's factions and the parties outside the coalition; the automatic record takes over when it reports a
 * later swearing-in, so a hand record nobody updated cannot hide a newer government.
 */
export function standingGovernment(snapshot: ElectionLifecycleSnapshot | null | undefined, now: number, record: GovernmentInOffice = governmentInOffice): StandingGovernment | null {
  const today = israelDay(now), sworn = swornGovernment(snapshot);
  const auto = sworn && snapshot ? fromLifecycle(sworn, snapshot) : null;
  if (today < record.sworn || (auto && auto.sworn > record.sworn)) return auto;
  return fromHandRecord(record, today);
}

/** Hebrew month of a date, in the ICU Hebrew calendar ("Heshvan", "Tishri", ...). */
const hebrew = new Intl.DateTimeFormat("en-u-ca-hebrew", { timeZone: "UTC", year: "numeric", month: "long", day: "numeric" });
const hebrewParts = (d: Date) => {
  const parts = hebrew.formatToParts(d);
  return { month: parts.find((x) => x.type === "month")!.value, year: Number(parts.find((x) => x.type === "year")!.value) };
};

/** Seven years in every nineteen have a thirteenth month. */
export const isHebrewLeapYear = (year: number) => (7 * year + 1) % 19 < 7;

/**
 * When the next Knesset election falls due if the Knesset serves its full term (Basic Law: The Knesset, sections 8
 * and 9): a four-year term, and the election on the third Tuesday of Heshvan in the Hebrew year that term ends, or on
 * the first Tuesday if the Hebrew year before it was a leap year.
 * `electionDay` is the date the current Knesset was elected (YYYY-MM-DD). A dissolution brings it forward.
 */
export function nextElectionDue(electionDay: string, termYears = 4): string {
  const elected = new Date(`${electionDay}T12:00:00Z`);
  const termEnds = new Date(elected);
  termEnds.setUTCFullYear(termEnds.getUTCFullYear() + termYears);
  const year = hebrewParts(termEnds).year;
  const nth = isHebrewLeapYear(year - 1) ? 1 : 3;
  // Heshvan falls in October or November; walk from the start of September and take that Tuesday.
  let tuesdays = 0;
  for (let d = new Date(Date.UTC(termEnds.getUTCFullYear(), 8, 1, 12)); d.getUTCFullYear() <= termEnds.getUTCFullYear(); d = new Date(+d + 86400000)) {
    const h = hebrewParts(d);
    if (h.year === year && h.month === "Heshvan" && d.getUTCDay() === 2 && ++tuesdays === nth) return d.toISOString().slice(0, 10);
  }
  throw new Error(`No Tuesday ${nth} of Heshvan ${year}`);
}

/** The Basic Law: The Knesset, as published (English by the Knesset; Hebrew on Wikisource). */
export const KNESSET_LAW_URL = {
  en: "https://main.knesset.gov.il/EN/activity/documents/BasicLawsPDF/BasicLawTheKnesset.pdf",
  he: "https://he.wikisource.org/wiki/%D7%97%D7%95%D7%A7_%D7%99%D7%A1%D7%95%D7%93:_%D7%94%D7%9B%D7%A0%D7%A1%D7%AA",
} as const;
