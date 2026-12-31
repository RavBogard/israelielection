/**
 * Everything the hall on the home page can show, in one edition's words: governments since 1992, recorded votes, today's
 * house, what parties said and signed, and the dates ahead. The past is written by hand in data/hall-history.json; the
 * rest is read from the site's own records, so a correction there reaches the hall by itself. Server only: the page
 * fetches the result from app/api/hall. No odds, and no order of likelihood.
 */
import { americanLine, type AmericanLine } from "@/lib/american-lines";
import { factionName } from "@/components/gov-graphics/names";
import billsJson from "@/data/bills.json";
import historyJson from "@/data/hall-history.json";
import finalJson from "@/data/final-result.json";
import timelineJson from "@/data/timeline-26.json";
import { agreements, docOf, promises, promiseState } from "@/lib/coalition-agreements";
import type { AxisKey, PositionRow } from "@/lib/compare";
import { ELECTION_DAY } from "@/lib/election-date";
import { shortDate, mediumDate, longDate } from "@/lib/format";
import { budgetElection, dissolvedOn, DISSENTERS, endings, fullRoute, utjFree, utjReleased, watched, type Vote } from "@/lib/government-endings";
import { governmentInOffice as g, stepState, type DatedStep, type GovSource, type Role } from "@/lib/government-in-office";
import { editionPath, isRtl, locale, type Lang } from "@/lib/i18n";
import { GOVERNMENT_HOME } from "@/lib/i18n/government-home";
import { positionText } from "@/lib/i18n/overlays";
import { pageText, sourceName } from "@/lib/i18n/page-text";
import { personName } from "@/lib/i18n/standing-home";
import { castOf, couldVote, members, partyLine, voteUrl, votes, type Member } from "@/lib/knesset";
import { memberPath, nameIn } from "@/lib/knesset-people";
import { ownWordsOn, type OwnWords } from "@/lib/own-words";
import { partyRoles } from "@/lib/party-now";
import { ISSUES } from "@/lib/positions";
import { bigVotes, dueToday, resultOf } from "@/lib/vote-day";
import { HALL_ABOUT, HALL_WORDS, type HallWords } from "./words";

export type Src = [name: string, url: string];
/** How a seat voted: for, against, abstained, present without voting, or no vote on the record. */
export type Cast = "f" | "a" | "b" | "p" | "n";
/** Which of the 120 places, which member (null when the record names none), which party, the vote, and whether it broke its party's line. */
export type Seat = [place: number, member: string | null, party: string, cast: Cast, broke: 0 | 1];
export type Fork = { label: string; side: Record<string, Vote>; text: string };
export type Stop = {
  id: string; kind: "gov" | "vote" | "total" | "now" | "road" | "what" | "empty"; date: string; era: "past" | "now" | "maybe";
  /** Under the strip, over the title, the title and the sentence under it. */
  lab: string; when: string; t: string; s: string; txt: string[]; src: Src[];
  /** Seats in the government; null while there is none. */
  co?: number | null;
  parts?: [party: string, name: string, seats: number, role: "c" | "s" | "o"][]; unknown?: boolean;
  seats?: Seat[]; names?: Record<string, string>; old?: boolean; need61?: boolean; counts?: [number, number];
  turn?: number; test?: "budget" | "dissolve"; hinge?: string[]; circled?: string; start?: number; forks?: Fork[]; /** The case on each side, quoted (lib/own-words.ts). */ both?: OwnWords | null; /** What it touches in the United States (lib/american-lines.ts). */ us?: AmericanLine | null;
};
export type HallIssue = {
  id: string; ask: string; said: string; signed: string; stances: [string, string][]; note: string; clauses: [string, string][]; soFar: string | null; src: Src[]; both?: OwnWords | null; us?: AmericanLine | null;
  pos: Record<string, { stance: string | null; text: string; source: string; url: string; via: boolean }>;
};
export type HallData = {
  rtl: boolean; /** Width of one date on the strip, in pixels. */ step: number; words: HallWords; about: [string, string][]; stops: Stop[]; issues: HallIssue[]; rebels: string[];
  members: Record<string, { n: string; h?: string; href?: string }>;
  party: Record<string, { n: string; r: Role; l: string; k: number; note: string; now: string | null; src: Src[] }>;
  base: Record<"budget" | "dissolve", Record<string, Vote>>; returns: Record<string, Vote>; rules: Record<"budget" | "dissolve", { ask: string; pass: string; fail: string }>;
};

type PastSource = { name: string; of?: string; date?: string; url: string };
type PastStop = { id: string; d: string; pm?: string; t: string; s: string; co?: number; src: PastSource[]; txt?: string[]; month?: boolean; gap?: boolean; parts?: [string, string, number, "c" | "s" | "o"][]; names?: Record<string, string>; voteId?: number; seats?: [number, string, string, Cast, 0 | 1][] };
const history = (historyJson as unknown as { stops: PastStop[] }).stops;

/** Two factions sit apart from the list whose answers they gave before the election. */
const ANSWERED_AS: Record<string, string> = { "yesh-atid": "byachad", bennett: "byachad", zehut: "rz" };
const bill = (id: string) => billsJson.bills.find((b) => b.id === id)! as unknown as { votes: Record<string, { for: number; against: number }>; what: string; next: string; sources: GovSource[] };
const exit = (id: string) => g.exits.find((e) => e.id === id)!, dated = (id: string) => g.dates.find((d) => d.id === id)!;

/** The 120 places: a place passes from a member who left to the one who took the seat, so one figure keeps it. */
export function places(all: Member[] = members): Member[][] {
  const takes = new Map<number, Member>();
  for (const m of all) if (m.replaced) takes.set(m.replaced, m);
  const isNew = all.filter((m) => m.from !== all[0].from && !m.replaced);
  for (const left of all.filter((m) => m.to && !takes.has(m.id))) {
    const day = (iso: string) => Date.parse(iso) / 864e5, next = isNew.find((n) => n.faction === left.faction && ![...takes.values()].includes(n) && Math.abs(day(n.from) - day(left.to!)) <= 1);
    if (next) takes.set(left.id, next);
  }
  const heirs = new Set([...takes.values()].map((m) => m.id));
  return all.filter((m) => !heirs.has(m.id)).map((m) => { const line = [m]; while (takes.has(line.at(-1)!.id)) line.push(takes.get(line.at(-1)!.id)!); return line; });
}

/** The record writes Ra'am and B'Yachad with straight marks; beside the hall's own sentences they are set as the sentences are. */
const curl = <T,>(x: T): T => (typeof x === "string" ? (/^(https?:|\/)/.test(x) ? x : x.replace(/'/g, "’")) : Array.isArray(x) ? x.map(curl) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, curl(v)])) : x) as T;

export const hallData = (lang: Lang, /** YYYY-MM-DD in Israel. */ today: string): HallData => (lang === "en" ? curl(record(lang, today)) : record(lang, today));

function record(lang: Lang, today: string): HallData {
  const t = pageText(lang), line = places();
  const src = (s: GovSource | PastSource): Src => {
    const name = "of" in s && s.of ? t(s.name, s.of) : sourceName(s.name, lang) ?? s.name;
    return [s.date ? `${name}, ${mediumDate(s.date, lang)}` : name, s.url];
  };
  const srcs = (list: readonly GovSource[]) => list.map(src);
  const month = (iso: string, style: "short" | "long") => new Intl.DateTimeFormat(locale(lang), { month: style, year: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T12:00:00Z`));
  // Persian short dates put the month first and read as the wrong day, so its strip names the month.
  const brief = (iso: string) => (lang === "fa" ? new Intl.DateTimeFormat(locale(lang), { month: "long", day: "numeric", timeZone: "UTC" }).format(new Date(`${iso}T12:00:00Z`)) : shortDate(iso, lang));
  const party = Object.fromEntries(g.factions.map((f) => {
    const role = f.partyId ? partyRoles.parties[f.partyId] : undefined, own = f.id === f.partyId && f.id !== "rz" ? role : undefined;
    return [f.id, { n: factionName(f.id, lang), r: f.role, l: nameIn(members.find((m) => m.name === f.leader) ?? { name: f.leader, he: f.leader }, lang).text, k: f.seats, note: t(f.note), now: own ? t(own.now) : null, src: role ? srcs(role.sources) : [] }];
  }));
  const own = (id: string, english: string) => (party[id] && g.factions.find((f) => f.id === id)!.name === english ? party[id].n : t(english));

  const people: HallData["members"] = Object.fromEntries(members.map((m) => [String(m.id), { n: nameIn(m, lang).text, h: lang === "en" ? m.he : undefined, href: editionPath(memberPath(m), lang) ?? memberPath(m) }]));
  const placeOf = new Map(line.flatMap((l, k) => l.map((m) => [m.id, k] as const)));

  const stops: Stop[] = history.map((h): Stop => {
    const base = { id: h.id, date: h.d, era: "past" as const, lab: month(h.d, "short"), when: (h.month ? month(h.d, "long") : mediumDate(h.d, lang)) + (h.pm ? ` · ${personName(t(h.pm), lang)}` : ""), t: t(h.t), s: t(h.s), txt: (h.txt ?? []).map((x) => t(x)), src: h.src.map(src) };
    if (h.parts) return { ...base, kind: "gov", co: h.co ?? null, unknown: h.gap, parts: h.parts.map(([id, n, k, r]) => [id, own(id, n), k, r]) };
    for (const [id, name] of h.seats!) people[`x${id}`] = { n: nameIn(members.find((m) => m.id === id) ?? { name, he: lang === "he" ? t(name) : name }, lang).text };
    // Some who sit in one place in turn today sat together in 2021: the first keeps the figure.
    const taken = new Set<number>(), seat = (id: number) => { const k = placeOf.get(id); if (k == null || taken.has(k)) return -1; taken.add(k); return k; };
    return { ...base, kind: "vote", old: true, co: h.co, names: Object.fromEntries(Object.entries(h.names!).map(([id, n]) => [id, own(id, n)])), src: [[t(HALL_WORDS.record), voteUrl(h.voteId!)], ...base.src], seats: h.seats!.map(([id, , p, c, b]) => [seat(id), `x${id}`, p, c, b]) };
  });

  /** A vote on the record, member by member. */
  const vote = (id: number, title: string, s: string, txt: string[], sources: readonly GovSource[], need61 = false): Stop[] => {
    const v = votes.find((x) => x.id === id);
    if (!v) return [];
    const date = v.at.slice(0, 10), C = { for: "f", against: "a", abstained: "b", present: "p" } as const;
    const seats = line.map((l, k): Seat => {
      const m = l.find((x) => castOf(v, x.id)) ?? l.find((x) => couldVote(v, x)), cast = m && castOf(v, m.id), faction = (m ?? l[0]).faction, whole = partyLine(v, faction);
      return [k, m ? String(m.id) : null, faction, cast ? C[cast] : "n", whole && (cast === "for" || cast === "against") && cast !== whole ? 1 : 0];
    });
    return [{ id: `v${id}`, kind: "vote", date, era: "now", lab: brief(date), when: mediumDate(date, lang), t: t(title), s: t(s), txt: txt.map((x) => t(x)), src: [[t(HALL_WORDS.record), voteUrl(id)], ...srcs(sources)], seats, need61 }];
  };
  const totals = (id: string, step: string, date: string, title: string, s: string): Stop => {
    const b = bill(id), v = b.votes[step];
    return { id: `t-${id}`, kind: "total", date, era: "now", lab: brief(date), when: mediumDate(date, lang), t: t(title), s: t(s), txt: [t(b.what), t(b.next)], src: srcs(b.sources), counts: [v.for, v.against] };
  };
  const event = (date: string) => timelineJson.events.find((e) => e.date === date)!.source as GovSource;
  const at = (id: string, date: string, rest: Omit<Stop, "id" | "date" | "lab" | "when" | "era"> & Partial<Stop>): Stop => ({ id, date, era: "now", lab: brief(date), when: mediumDate(date, lang), ...rest });

  const ag = bill("attorney-general"), tv = bill("broadcasting"), war = bill("war-damage"), motions = exit("replace");
  const elected = finalJson.lists.filter((l) => l.seats > 0).map((l) => [l.id, l.id === "rz" ? t("Religious Zionism–Zehut") : factionName(l.id, lang), l.seats, "o"] as [string, string, number, "o"]);
  const checked = g.checked;
  stops.push(
    at("e2026", ELECTION_DAY, { kind: "gov", co: null, t: t("The election: nobody has 61"), s: t("Likud is first with 27. Netanyahu’s outgoing coalition has 53 seats, the bloc against him 48, and the Joint List and Ra’am 19."), txt: [], src: srcs([event("2026-10-30")]), parts: elected }),
    totals("draft-arrests", "early", "2026-11-25", "The draft splits the new Knesset first", "A pause in arresting yeshiva draft refusers fails, 49 to 63. We have totals, not names."),
    at("b2026", "2026-12-05", { kind: "gov", co: null, t: t("B’Yachad breaks into three"), s: t("Six members cross to Yashar!, Lapid takes five, and Bennett sits alone."), txt: [t("Zehut had split from Religious Zionism three days earlier.")], src: srcs([event("2026-12-05"), event("2026-12-02")]), parts: g.factions.map((f) => [f.id, factionName(f.id, lang), f.seats, "o"]) }),
    totals("judges", "final", "2026-12-09", "How judges are chosen changes back", "65 to 44, the day before the government is sworn in. We have the totals, not the names."),
    ...vote(46858, "Eisenkot’s government is born", "58 to 50. Eight of the 58 are Ra’am’s, from outside the government.", [g.vote.note], [g.vote.source]),
    ...vote(46914, "The attorney general’s opinions stay binding", "A law weakening the office is repealed before it starts, 59 to 40.", [ag.what, ag.next], ag.sources),
    ...vote(46956, "The broadcasting law goes", "Repealed 58 to 42. The Joint List votes with the government.", [tv.what, tv.next], tv.sources),
    ...vote(46959, "The first try to bring it down", "Likud’s no-confidence motion gets 40 votes. It needed 61.", [motions.text, "The coalition sat out, so most seats show no vote."], motions.sources, true),
    ...vote(46960, "Money for war damage, first vote", "55 to 40. Bennett and the Joint List vote with the coalition.", [war.what, war.next], war.sources),
    ...vote(46965, "Who runs the committees", "61 to 44 for the Knesset’s permanent committees, the first recorded vote since the swearing-in where this side reached 61.", ["Members of the Joint List and Ra’am were given committees to chair."], partyRoles.parties.raam.sources.slice(1, 2)),
    ...vote(46978, "A second try, and a crossing", "38 votes, one of them from Eisenkot’s own party. The record does not say why.", [motions.text], motions.sources, true),
  );
  // A big vote joins the strip by itself once data/calls.json names it, unless a stop above already tells it.
  for (const c of bigVotes) { const r = resultOf(c); if (r && !stops.some((x) => x.id === `v${r.vote.id}`)) stops.push(...vote(r.vote.id, r.title, r.title, [], []).map((x) => ({ ...x, id: `call-${c.id}`, s: t(r.passed ? HALL_WORDS.passes : HALL_WORDS.fails, String(r.vote.for.length), String(r.vote.against.length)) }))); }
  stops.sort((a, b) => a.date.localeCompare(b.date));
  // On the day of a big vote, today's seats ask how it will go.
  const due = bigVotes.find((c) => dueToday(c, today)), voting: Partial<Stop> = due ? { when: t("The Knesset is due to vote today"), t: t(due.title), s: t("Passing takes more votes for than against. No votes are on the record yet.") } : {};
  stops.push(at("now", checked, { kind: "now", lab: t(HALL_WORDS.today), when: t(HALL_WORDS.asOf, mediumDate(checked, lang)), co: g.factions.filter((f) => f.role === "coalition").reduce((n, f) => n + f.seats, 0),
    t: GOVERNMENT_HOME[lang].lasts.q, s: t("Gadi Eisenkot’s five parties are seven short of 61. Ra’am’s eight, from outside, make it 62."), txt: [t(g.standfirst), t(endings.standfirst)], src: srcs([g.vote.source, ...g.factionsSources.slice(0, 1)]),
    seats: line.map((l, k) => [k, String(l.at(-1)!.id), l.at(-1)!.faction, "n", 0]), ...voting }));

  /* The dates ahead. A date that has passed, or a step that is done, leaves the strip by itself. */
  const side = (id: string, change: Record<string, Vote> = {}): Record<string, Vote> => { const { [DISSENTERS]: rebels, ...rest } = endings.scenarios.find((s) => s.id === id)!.votes; return { ...rest, rebels, ...change }; };
    /** Still open: its last day has not passed, and it has not been voted through. */
  const ahead = (s: DatedStep, stop?: string) => !bigVotes.some((c) => c.stop === stop && resultOf(c)?.passed) && stepState(s, today) === "ahead";
  type Ahead = Omit<Stop, "lab" | "when" | "era" | "s" | "kind" | "turn"> & { open: boolean; lab?: string; about?: string; setup: string };
  const tension = (id: string) => t(g.tensions.find((x) => x.id === id)!.text), raam = dated("raam"), law = dated("service-law"), budget = dated("budget");
  const turns = ([
    { id: "f-any", open: true, date: checked, lab: t("Any day"), about: t("any day"), test: "dissolve", hinge: ["utj", "raam"], circled: t("UTJ’s five and Ra’am’s eight"), start: 0, t: t("Could the opposition end it tomorrow?"), setup: t("It takes 61 votes to dissolve the Knesset."),
      forks: [{ label: t("UTJ joins them"), side: side("dissolve-utj"), text: t("Even with UTJ they have 56, five short.") }, { label: t("Ra’am joins too"), side: side("dissolve-raam"), text: t("With UTJ and Ra’am they have 64, and an election follows.") }],
      txt: [t(exit("dissolve").text)], src: srcs(exit("dissolve").sources) },
    { id: "f-raam", open: ahead(raam), date: raam.date, about: t("About {0}", brief(raam.date)), test: "budget", hinge: ["raam"], circled: t("Ra’am’s eight"), start: 1, t: t("Does Ra’am keep backing the government?"), setup: t("Its leader reportedly gave Eisenkot a month to let it in."),
      forks: [{ label: t("It votes yes"), side: side("december"), text: t("With its votes, a budget passes by seven votes.") }, { label: t("It sits out"), side: side("no-raam"), text: t("If it only sits out, a budget fails by one vote.") }],
      txt: [t(raam.text), t(watched.find((w) => w.id === "raam")!.ifMissed), tension("raam")], src: srcs([raam.source]) },
    { id: "f-law", open: ahead(law, "f-law"), date: law.date, test: "budget", hinge: ["utj"], circled: t("UTJ’s five"), start: 1, t: t("Does UTJ turn over the draft?"), setup: t("A service law is due. Until it passes, no final budget vote."),
      forks: [{ label: t("UTJ stays"), side: side("december"), text: t("If UTJ stays, a budget passes by seven votes.") }, { label: t("UTJ votes no"), side: side("no-utj"), text: t("If UTJ votes no, a budget fails by three votes.") }],
      txt: [t(law.text), t("If the law is late, UTJ may vote against the government from {0} and against the budget from {1}, by our reading of its agreement.", longDate(utjFree, lang), longDate(utjReleased, lang)), tension("draft")], src: srcs([law.source, endings.lanesSources[0]]) },
    { id: "f-budget", open: ahead(budget, "f-budget"), date: budget.date, test: "budget", hinge: ["utj", "raam"], circled: t("UTJ’s five and Ra’am’s eight"), start: 0, t: t("Is there a budget by the last day?"), setup: t("This deadline is law."),
      forks: [{ label: t("Both stay"), side: side("december"), text: t("If Ra’am and UTJ both stay, it passes and the government carries on.") }, { label: t("Both turn"), side: side("no-utj", { raam: "abstain" }), text: t("If both turn, it fails. The next day the Knesset dissolves.") }],
      txt: [t(budget.text), t(endings.deadline.text)], src: srcs([budget.source, ...endings.deadline.sources]) },
  ] as Ahead[]).filter((x) => x.open).map(({ open, ...x }) => (void open, x));
  stops.push(at("f-ahead", checked, { kind: "road", era: "maybe", lab: t("To come"), when: t("From here on, nothing has happened yet"), t: t("The possible turning points"), s: t("Each date ahead asks one question. The seats show both answers. Most turn on these 17 votes."), src: [],
    txt: [t("The 17 are Ra’am’s eight, United Torah Judaism’s other five, and the four coalition members who voted against the government on its first day. Which 17 to watch is our reading. The Joint List and others could matter too."), t("At each stop, choose an answer and watch who crosses. Or hold any party and drag it to try your own.")] }));
  turns.forEach(({ setup, about, lab, ...x }, i) => stops.push({ ...x, both: ownWordsOn(x.id, lang), kind: "what", era: "maybe", s: setup, turn: i + 1, lab: lab ?? brief(x.date), when: t(HALL_WORDS.turn, String(i + 1), String(turns.length), about ?? brief(x.date)) }));
  if (ahead(budget, "f-budget")) {
    const route = fullRoute(endings.routes.find((r) => r.id === "budget")!);
    stops.push(at("f-empty", dissolvedOn, { kind: "empty", era: "maybe", when: t(HALL_WORDS.noBudget, mediumDate(dissolvedOn, lang)), t: t("No budget? The Knesset empties"), s: t("If none has passed by {0}, the Knesset dissolves by law. Nobody has to vote for it.", longDate(budget.date, lang)),
      txt: [t(route.text), t(route.after).replace("{dissolved}", longDate(dissolvedOn, lang)).replace("{election}", longDate(budgetElection, lang))], src: srcs(route.sources) }));
  }

  /* What parties said before the vote, against what the partners signed after it. */
  const issue = (id: string, axis: AxisKey, file: string, ask: string, said: string, signed: string, clauses: string[], promise: string | null): HallIssue => {
    const data = ISSUES[axis], list = clauses.map((c) => agreements.clauses.find((x) => x.id === c)!), p = promise ? promises.find((x) => x.id === promise) : null, state = p && promiseState(p, today);
    const docs = [...new Set(list.flatMap((c) => c.refs.map((r) => r.doc)))].map(docOf);
    return {
      id, both: ownWordsOn(id, lang), us: americanLine(id, lang), ask: t(ask), said: t(said), signed: t(signed), stances: data.stances!.map((s, i) => [s.id, positionText(file, data, `stances.${i}.label`, lang).text]), note: positionText(file, data, "note", lang).text,
      clauses: list.map((c) => [t(c.title), t(c.text)]), soFar: p && state ? `${t(state === "passed" ? "Date passed, not yet checked" : agreements.grades[state].name)}. ${p.texts.map((x) => t(x)).join(" ")}` : null,
      src: [...docs.map((d): Src => [t("{0} (Hebrew)", t(d.name)), d.url]), ...list.flatMap((c) => srcs(c.sources))],
      pos: Object.fromEntries(g.factions.map((f) => {
        const row = data.rows.find((r: PositionRow) => r.party === (ANSWERED_AS[f.id] ?? f.id))!, silent = f.id === "zehut" && axis !== "war";
        return [f.id, { stance: silent || row.basis === "unstated" ? null : row.stance ?? null, text: silent ? t("Its joint list with Religious Zionism answered as one. We found no separate answer from Zehut, so its seat stays here.") : positionText(file, row, "text", lang, row.party).text, source: row.source ?? "", url: row.url ?? "", via: f.id === "yesh-atid" || f.id === "bennett" }];
      })),
    };
  };
  const rule = (id: "budget" | "dissolve") => { const x = endings.tests.find((y) => y.id === id)!; return { ask: t(x.ask), pass: t(x.pass), fail: t(x.fail) }; };
  for (const s of stops) s.us = americanLine(s.id, lang);
  return {
    rtl: isRtl(lang), step: ["en", "he"].includes(lang) ? 68 : 80, stops, party, members: people,
    words: Object.fromEntries(Object.entries(HALL_WORDS).map(([k, x]) => [k, t(x)])) as HallWords, about: HALL_ABOUT.map(([h, p]) => [t(h), t(p)]),
    rebels: endings.dissenters.map((d) => String(members.find((m) => m.name === d.name)!.id)),
    base: { budget: side("december"), dissolve: side("dissolve-utj", { utj: "against" }) }, returns: side("dissenters-return"), rules: { budget: rule("budget"), dissolve: rule("dissolve") },
    issues: [
      issue("i-draft", "draft", "haredi-draft", "Who wants yeshiva students drafted?", "47 of the government’s 54 seats campaigned to draft everyone.", "All five partners then signed a path to exempt men who study Torah full time.", ["service-law", "service-terms", "budget-bar"], "basic-law"),
      issue("i-inquiry", "war", "war-hostages", "Who wanted a state inquiry into October 7?", "59 seats asked for a state commission. The rest wanted another kind, or left it open.", "The partners signed one, and the cabinet set it up on day four.", ["inquiry"], "inquiry"),
      issue("i-marriage", "relig", "religion-state", "Who wants civil marriage?", "47 of the government’s 54 seats do.", "They also signed a veto: nothing changes without United Torah Judaism’s written consent.", ["status-quo", "pluralism"], null),
      issue("i-westbank", "wb", "west-bank", "Who would annex West Bank land?", "The government’s partners gave three different answers, and United Torah Judaism gave none.", "They signed to end the settlement administration and to focus policy on settlement blocs.", ["settlement-admin", "settlement-policy"], "settlement-admin"),
    ],
  };
}
