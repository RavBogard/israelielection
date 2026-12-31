"use client";

import { quietReplace } from "@/lib/quiet-history";
import { countShare } from "@/lib/usage";
import SeatBasis from "./seat-context/SeatBasis";
import { useSeatContext } from "./seat-context/SeatContextProvider";
import { LIFECYCLE } from "@/lib/i18n/election-lifecycle";
import { POST_COUNT, fill } from "@/lib/i18n/post-count";
import RedLines from "./coalition/RedLines";
import { contextToPoll, contextRoleTotals, contextVoteDependence, unmappedLists } from "@/lib/seat-context";
import type { SharedSeatContext } from "@/lib/election-lifecycle/types";
import { Fragment, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import {partyColor,partyInk,blocColorStrip,PARTY_FALLBACK} from "@/lib/party-colors";
import { arrangementKey, restorationGate } from "@/lib/builder-state";
import "./interactives.css";
import "./coalition.css";
import Governing from "./coalition/Governing";
import type { StanceMap } from "@/lib/cohesion";
import ProfileDetail from "./ProfileDetail";
import PartyPreview from "./coalition/PartyPreview";
import { supportFill } from "./coalition/support-fill";
import { En, Loc, rich } from "./coalition/Loc";
import PageHead from "./PageHead";
import SeatBar from "./SeatBar";
import { averagePoll, blocs, mainPolls, parties, pledgeRules } from "@/lib/data";
import { forecast, FORECAST_ID, forecastPoll } from "@/lib/forecast";
import { MAJORITY, KNESSET, pledgeConflicts, tally, type TallyText, type Warning, type WarningText } from "@/lib/coalition";
import type { UnstatedMap } from "@/lib/coalition-governing";
import { arrangement, arrangementWarnings, initialVoteDependence, restoreRoles, roleOf, ROLE_LABELS, writeRoles, type RoleOverrides, type SupportRole } from "@/lib/coalition-arrangement";
import { outcomeLabel, pledgeOutcomes, profileIdOf, rosterOf, SITTING_ID, sittingCabinet, sittingGroups, sittingPoll, sittingRoles, sittingRules } from "@/lib/sitting-house";
import { governmentInOffice } from "@/lib/government-in-office";
import PledgeRecord from "./coalition/PledgeRecord";
import { comma, textFrom, type PageDict } from "@/lib/i18n/page-text-client";
import { NOW_WORDS } from "./coalition/now-words";
import scenarioData from "@/data/coalition-scenarios.json";
import { fmt, mediumDate, shortDate } from "@/lib/format";
import { lettersOf } from "@/lib/letters";
import { AVERAGE_ID, BLOC_ORDER, blocTotals, pollLabel, seatFigure } from "@/lib/polls";
import { RESULTS_ID } from "@/lib/results";
import type { Party, Poll } from "@/lib/types";
import { editionPath, type Lang } from "@/lib/i18n";
import builder, { type BuilderText, type VerdictKey } from "@/lib/i18n/builder";
import { list } from "@/lib/i18n/he-grammar";
import { useLang } from "@/lib/i18n/lang";
import { blocText, partyText, pledgeText, pollsterText, scenarioText } from "@/lib/i18n/overlay-text";

const POLL_KEY = "cb-poll";
const MAY_9 = "/coalition-builder/get-to-may-9";
/** The history note under the panel, keyed "historical" in data/he/coalition-scenarios.json. */
const HISTORY = { id: "historical", ...scenarioData.historical };
/** The picker: election results once counting starts, then the current average, then each current poll. */
/** After the vote the picker offers three sources: the count projection (the default), the saved pre-vote forecast and the final poll average. No exit polls, no single polls (Daniel, 2026-10-28). */
const pickList = (results: Poll | null, context: SharedSeatContext | null, sitting: boolean) => [...(sitting ? [sittingPoll] : []), ...(context ? [{ ...contextToPoll(context), id: "current" }] : []), ...(!context && results ? [results] : []), forecastPoll, averagePoll];
/** Cards for a poll: a list hidden for lack of polling still appears if the count gives it seats. */
const cardsFor = (poll: Poll) =>
  rosterOf(poll).filter((p) => p.coalitionCard !== "hidden" || ((poll.id === RESULTS_ID || poll.id === "current") && (poll.results[p.id]?.seats ?? 0) > 0));
const fillVars = (p: Party) =>
  ({ "--fill": partyColor(p.id), "--fill-ink": partyInk(p.id) }) as React.CSSProperties;
const countPhrase = (poll: Poll, T: BuilderText) => T.countPhrase(poll.resultState?.freshness === "stale");

/** Averages print one decimal, as everywhere on the site; a single poll or the count prints its own figures. */
const seatNum = (poll: Poll) => (poll.id === AVERAGE_ID ? seatFigure : fmt);

function seatLabel(p: Party, poll: Poll, T: BuilderText = builder.en) {
  const r = poll.results[p.id];
  if(poll.id==="current")return {txt:String(r?.seats??0),na:false,below:(r?.seats??0)===0};
  if (!r) return { txt: T.seatNA, na: true, below: false };
  const below = !!r.belowThreshold || r.seats === 0;
  return { txt: below ? T.seatBelow : seatNum(poll)(r.seats), na: false, below };
}

/** A party's name as this edition shows it, as text (for titles, labels and sentences). */
const nameIn = (p: Party, lang: Lang) => partyText(p, "name", lang).text;

function PollNote({ poll, lang, dict }: { poll: Poll; lang: Lang; dict: PageDict }) {
  const T = builder[lang];
  const t = blocTotals(poll, parties);
  const shown = BLOC_ORDER.filter((b) => t[b] > 0).map((b) => blocs.find((x) => x.id === b)!);
  const lumped = poll.combined.map((c) => c.parties.map((id) => { const p = parties.find((x) => x.id === id); return p ? nameIn(p, lang) : id; }));
  if (poll.id === SITTING_ID) return <p className="pollnote">{textFrom(dict)(NOW_WORDS.note, mediumDate(poll.published, lang))} <Link href={editionPath("/government#gio-who", lang)!}>{textFrom(dict)(NOW_WORDS.who)}</Link></p>;
  return (
    <p className="pollnote">
      {poll.id === RESULTS_ID ? (
        <>
          {rich(T.noteResults(countPhrase(poll, T)))}<En page={lang}>{poll.note}</En>{" "}
          {poll.resultState && T.noteSnapshot(poll.resultState.capturedAt, poll.resultState.sourceUpdatedAt)}
          {T.noteByBloc}
        </>
      ) : poll.id === AVERAGE_ID ? (
        <>
          {rich(T.noteAverage(mainPolls.length, mainPolls.map((p) => `${pollsterText(p.pollster, lang).text} ${shortDate(p.published, lang)}`).join(", ")))}
          <Link href={editionPath("/polls", lang)!}>{T.noteMethod}</Link>. {T.noteByBloc}
        </>
      ) : poll.id === FORECAST_ID ? (
        <>
          {rich(T.noteForecast(mediumDate(poll.published, lang), forecast.majority.net))}
          <Link href={editionPath("/forecast", lang)!}>{T.noteForecastMethod}</Link>. {T.noteByBloc}
        </>
      ) : (
        <>{rich(T.notePoll(pollLabel(poll, lang), mediumDate(poll.published, lang)))}{T.noteByBloc}</>
      )}
      {shown.map((b, i) => (
        <span key={b.id}>
          {i > 0 && ", "}
          <Loc v={blocText(b, lang)} page={lang} /> <b>{seatNum(poll)(t[b.id])}</b>
        </span>
      ))}
      .{lumped.map((l) => T.noteLumped(l))}
    </p>
  );
}

/** A party card drawn as its ballot slip: the letters a voter picks, the name, the seats. */
function Slip({ p, poll, on, onToggle, onProfile, role, onRole, conflict, lang, context, changedFrom, dict }: { dict: PageDict; /** The part this faction plays today, when the reader has given it another. */ changedFrom?: SupportRole; p: Party; poll: Poll; on: boolean; onToggle: () => void; onProfile: (el: HTMLButtonElement) => void; role: SupportRole; onRole: (role: SupportRole) => void; conflict: boolean; lang: Lang;context?:SharedSeatContext|null }) {
  const T = builder[lang];
  const letters = lettersOf[p.id];
  const name = nameIn(p, lang);
  const nm = <span className="nm"><Loc v={partyText(p, "name", lang)} page={lang} /></span>;
  const ld = <span className="ld"><Loc v={dict[p.leader] ? { text: dict[p.leader], lang } : partyText(p, "leader", lang)} page={lang} /></span>;
  const profile = (
    <button type="button" className="prof" aria-haspopup="dialog" aria-label={T.profileLabel(name)} onClick={(e) => onProfile(e.currentTarget)}>
      {T.profile}
    </button>
  );
  // A list written off in the polls gets a normal slip if the count gives it seats.
  if (p.coalitionCard === "out" && poll.id!=="current" && !((poll.id === RESULTS_ID || poll.id === "current") && (poll.results[p.id]?.seats ?? 0) > 0)) {
    return (
      <div className="slip out" style={fillVars(p)}>
        <div className="face">
          {letters && <span className="letters" lang="he" dir="rtl">{letters}</span>}
          {nm}
          {ld}
          <span className="status">{p.status != null && <Loc v={partyText(p, "status", lang)} page={lang} />}</span>
        </div>
        <div className="foot">{profile}</div>
      </div>
    );
  }
  const s = seatLabel(p, poll, T);
  const src = context ? `${LIFECYCLE[lang][context.basis]} · ${LIFECYCLE[lang][context.seatStatus]}` : poll.id === SITTING_ID ? textFrom(dict)(NOW_WORDS.source) : poll.id === RESULTS_ID ? countPhrase(poll, T) : poll.id === AVERAGE_ID ? T.averageSource(mainPolls.length) : poll.id === FORECAST_ID ? T.forecastSource(mediumDate(poll.published, lang)) : T.pollWithDate(pollLabel(poll, lang), mediumDate(poll.published, lang));
  const tip0 = s.na ? T.tipNA(poll.pollster, name, src) : s.below ? T.tipBelow(src) : T.tipSeats(s.txt, src);
  const tip = conflict ? T.tipConflict(tip0) : tip0;
  return (
    <div className={`slip${on ? " on" : ""}${role !== "cabinet" && role !== "opposition" ? " outside" : ""}${changedFrom ? " changed" : ""}`} style={fillVars(p)}>
      <button type="button" className="face" aria-pressed={on} onClick={onToggle} title={tip}>
        {letters && <span className="letters" lang="he" dir="rtl">{letters}</span>}
        {nm}
        {ld}
        <span className={`seats${s.na ? " na" : ""}`}>
          {s.txt}
          <small>{context ? LIFECYCLE[lang].seats : s.na ? T.seatSmall.na : s.below ? T.seatSmall.below : T.seatSmall.seats}</small>
        </span>
      </button>
      <div className="foot">
        {profile}
        {conflict && <a className="pmark" href="#pledge-notes">{T.pledgeMark}</a>}
      </div>
      {changedFrom && <p className="changed-from">{textFrom(dict)("Changed. Today: {0}", textFrom(dict)(NOW_WORDS.roles[changedFrom]))}</p>}
      {role !== "opposition" && (
        <label className="role-picker">{T.roleFor(name)}
          <select value={role} onChange={(e) => onRole(e.target.value as SupportRole)}>
            {(Object.keys(ROLE_LABELS) as SupportRole[]).map((value) => <option key={value} value={value}>{T.cardRoles[value]}</option>)}
          </select>
        </label>
      )}
    </div>
  );
}

function Drawer({ party, onClose, lang, context }: { party: Party; onClose: () => void; lang: Lang;context?:SharedSeatContext|null }) {
  const ref = useRef<HTMLElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    closeBtn.current?.focus();
    const root = document.documentElement;
    root.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "Tab" && ref.current) {
        const f = [...ref.current.querySelectorAll<HTMLElement>('button,a[href],[tabindex]:not([tabindex="-1"])')];
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      root.style.overflow = "";
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);
  return (
    <>
      <div className="scrim" onClick={onClose} />
      <aside className="drawer" role="dialog" aria-modal="true" aria-labelledby="dtitle" ref={ref}>
        <div className="dhead">
          <button className="btn" type="button" onClick={onClose} ref={closeBtn}>
            {builder[lang].close}
          </button>
        </div>
        <div className="dbody">
          {lang === "en" ? <ProfileDetail party={party} headingId="dtitle" context={context}/> : <PartyPreview party={party} headingId="dtitle" lang={lang} context={context}/>}
        </div>
      </aside>
    </>
  );
}

/** The pledge and condition notes for the chosen parties: yellow goes against a recorded pledge, grey is a stated condition. */
function Warns({ warns, lang, dict, outcomes = false }: { warns: Warning[]; lang: Lang; dict: PageDict; outcomes?: boolean }) {
  if (!warns.length) return null;
  const T = builder[lang];
  return (
    <div className="warns" id="pledge-notes">
      {warns.map((w) => (
        <div key={w.id} className={`warn${w.kind === "condition" ? " info" : ""}`}>
          <b>{w.kind === "condition" ? T.warnCondition : T.warnPledge}</b>
          <Loc v={{ text: w.message, lang: w.lang ?? "en" }} page={lang} />
          <cite><En page={lang}>{w.source}</En></cite>
          {outcomes && pledgeOutcomes[w.id] && <span className="since"><b className={`po-tag ${pledgeOutcomes[w.id].status}`}>{textFrom(dict)(outcomeLabel(pledgeOutcomes[w.id]))}</b> {textFrom(dict)(pledgeOutcomes[w.id].text)}</span>}
        </div>
      ))}
    </div>
  );
}

/** A named line-up a reader can load in one tap, with the seats it once held for the "then vs now" line. `noteLang`: the language `note` is in. */
export type Preset = { ids: string[]; label: string; seats: number; year: number; note?: string | null; noteLang?: Lang };

/** One-tap line-ups on today's factions: the government, and the changes most talked about. */
const without = (roles: RoleOverrides, id: string): RoleOverrides => Object.fromEntries(Object.entries(roles).filter(([k]) => k !== id));
const NOW_PRESETS: { label: string; cabinet: string[]; roles: RoleOverrides }[] = [
  { label: NOW_WORDS.presets[0], cabinet: sittingCabinet, roles: sittingRoles },
  { label: NOW_WORDS.presets[1], cabinet: [...sittingCabinet, "raam"], roles: without(sittingRoles, "raam") },
  { label: NOW_WORDS.presets[2], cabinet: [...sittingCabinet, "shas"], roles: sittingRoles },
  { label: NOW_WORDS.presets[3], cabinet: sittingCabinet.filter((id) => id !== "utj"), roles: sittingRoles },
];

const SITTING_SET = new Set(sittingCabinet);

/** How the current poll is named in a sentence. */
const pollPhrase = (poll: Poll, T: BuilderText, lang: Lang, dict: PageDict) =>
  poll.id === SITTING_ID ? textFrom(dict)(NOW_WORDS.phrase) : poll.id === RESULTS_ID ? countPhrase(poll, T) : poll.id === AVERAGE_ID ? T.averagePhrase(mainPolls.length) : poll.id === FORECAST_ID ? T.forecastPhrase(mediumDate(poll.published, lang)) : T.pollWithDate(pollLabel(poll, lang), mediumDate(poll.published, lang));

/** Against in the first vote: a grey between ink-3 and the empty track, so it reads as filled but not as a list. */
const AGAINST = "color-mix(in srgb, var(--ink-3) 65%, var(--cell))";
const OUTSIDE_NEXT: Record<SupportRole, SupportRole> = { opposition: "support", support: "abstain", abstain: "opposition", cabinet: "cabinet" };

export default function CoalitionBuilder({ results = null, embedded = false, preset, stances, unstated, initialContext = null, pinned = false, sitting = false, dict = {}, next, call, deadline }: { /** The last day to pass the budget, while it is ahead: the page then asks whether this government survives. */ deadline?: string; /** Links onward, under the tool. */ next?: ReactNode; /** A sentence with the way to a vote the reader can call. */ call?: ReactNode;  /** Offer today's factions and open on the government in office . */ sitting?: boolean; /** The words `sitting` needs, in the page's language (coalition/now-strings.ts). */ dict?: PageDict;  results?: Poll | null; embedded?: boolean; preset?: Preset; stances?: StanceMap; unstated?: UnstatedMap; initialContext?: SharedSeatContext | null; pinned?: boolean }) {
  // On the home page the builder sits under the page's own heading, so its title is an h2.
  const lang = useLang();
  const T = builder[lang];
  const shared = useSeatContext(initialContext, pinned);
  const context = shared.context;
  const C = LIFECYCLE[lang];
  const PC = POST_COUNT[lang];
  const allPartyIds = useMemo(() => [...new Set([...parties.map((party) => party.id), ...(sitting ? rosterOf(sittingPoll).map((p) => p.id) : []), ...Object.keys(context?.pointSeats ?? {})])], [context, sitting]);
  const choices = useMemo(() => pickList(results, context, sitting), [results, context, sitting]);
  const choicesRef = useRef(choices);
  useEffect(() => { choicesRef.current = choices; }, [choices]);
  const [pollId, setPollId] = useState(sitting ? SITTING_ID : "current");
  const [sel, setSel] = useState<Set<string>>(() => new Set(sitting ? sittingCabinet : []));
  const [roles, setRoles] = useState<RoleOverrides>(sitting ? sittingRoles : {});
  const [profile, setProfile] = useState<string | null>(null);
  const [sent, setSent] = useState("");
  // The last change, for the one status line screen readers hear.
  const [said, setSaid] = useState("");
  const opener = useRef<HTMLButtonElement | null>(null);
  const ready = useRef(false);
  const gate = useRef(restorationGate());
  // The sticky phone summary steps aside while the full meter is on screen, so the total is never shown twice.
  const meterRef = useRef<HTMLDivElement>(null);
  const [meterSeen, setMeterSeen] = useState(false);
  useEffect(() => {
    const el = meterRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setMeterSeen(e.isIntersecting), { rootMargin: "-60px 0px 0px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Restore from the URL (?poll=…&with=a,b&support=…&abstain=…) first, then the remembered poll.
  useEffect(() => {
    const restore = () => {
    const q = new URLSearchParams(window.location.search);
    const choices = choicesRef.current;
    if (sitting && !["poll", "with", "support", "abstain"].some((k) => q.has(k))) {
      const cabinet = new Set(sittingCabinet);
      gate.current.restore(arrangementKey(SITTING_ID, cabinet, sittingRoles));
      setPollId(SITTING_ID);
      setSel(cabinet);
      setRoles(sittingRoles);
      ready.current = true;
      return;
    }
    let p = q.get("poll");
    if (!p) try { p = localStorage.getItem(POLL_KEY); } catch {}
    // On results night the count wins over a remembered poll; a shared link still picks its own.
    if (context && !q.get("poll")) p = "current";
    if (p && choices.some((x) => x.id === p)) setPollId(p);
    const restored = restoreRoles(q, allPartyIds);
    const restoredPoll = p && choices.some((x) => x.id === p) ? p : context ? "current" : FORECAST_ID;
    gate.current.restore(arrangementKey(restoredPoll, restored.cabinet, restored.overrides));
    setPollId(restoredPoll);
    setSel(restored.cabinet);
    setRoles(restored.overrides);
    ready.current = true;
    };
    restore();
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  // Context refreshes update figures; only browser navigation restores selections.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep the URL shareable.
  useEffect(() => {
    if (!ready.current || !gate.current.shouldWrite(arrangementKey(pollId, sel, roles))) return;
    const q = writeRoles(new URLSearchParams(window.location.search), sel, roles, allPartyIds);
    q.set("poll", pollId);
    quietReplace(`${window.location.pathname}?${q.toString().replace(/%2C/g, ",")}${window.location.hash}`);
  }, [pollId, sel, roles, allPartyIds]);

  const poll = choices.find((p) => p.id === pollId) ?? choices[0];
  const sn = seatNum(poll);
  const isNow = poll.id === SITTING_ID;
  // The lists the seats belong to: the ones that ran, or today's factions.
  const roster = rosterOf(poll);
  const rules = isNow ? sittingRules : pledgeRules;
  // The Hebrew edition's words for the tally's group note and the pledge notes; English passes none, so its output is unchanged.
  const tallyText: TallyText | undefined = lang === "en" ? undefined : { P: T, name: (p) => nameIn(p, lang), pollster: pollsterText(poll.pollster, lang).text };
  const warnText: WarningText | undefined = lang === "en" ? undefined : { message: (r) => pledgeText(r, lang), name: (p) => nameIn(p, lang), and: (n) => list(n) };
  const selectedContext = pollId === "current" ? context : null;
  const unknown = selectedContext ? unmappedLists(selectedContext, parties) : [];
  const raw = selectedContext ? contextRoleTotals(selectedContext, sel, roles) : null;
  const baseTally = tally(sel, roster, poll, tallyText);
  const t = raw ? { ...baseTally, total: raw.cabinet, partial: false } : baseTally;
  const warns = arrangementWarnings(sel, roles, roster, rules, warnText);
  const conflicts = pledgeConflicts(sel, roster, rules);
  const conflictIds = new Set(conflicts.flatMap((c) => c.ids));
  const baseVote = arrangement(sel, roles, roster, poll);
  const vote = raw ? { ...baseVote, yes: raw.yes, no: raw.no, abstain: raw.abstain, cabinet: raw.cabinet, represented: 120, complete: raw.complete, approximate: false, outcome: (raw.cabinet === 0 ? "empty" : raw.passes ? "passes" : "fails") as typeof baseVote.outcome } : baseVote;
  const supportIds = Object.keys(roles).filter((id) => roles[id] === "support");
  const outsideRoles = Object.values(roles).some((r) => r === "support" || r === "abstain");
  const cooperation = new Set([...sel, ...supportIds]);
  const voteNeeded = selectedContext ? contextVoteDependence(selectedContext,sel,roles) : initialVoteDependence(sel, roles, roster, poll);
  const segsOf = (ids: Set<string>, hatched = false) => [...tally(ids, roster, poll).segments.map((s) => {
    const party = roster.find((p) => p.name === s.name);
    const c = party ? partyColor(party.id) : PARTY_FALLBACK;
    return { key: party?.id ?? s.name, seats: s.seats, color: hatched ? supportFill(c) : c, title: `${party ? nameIn(party, lang) : s.name}: ${sn(s.seats)}` };
  }), ...unknown.filter((row) => ids.has(row.id)).map((row) => ({ key: row.id, seats: row.seats, color: hatched ? supportFill(PARTY_FALLBACK) : PARTY_FALLBACK, title: `${row.label}: ${row.seats}` }))];
  const cabSegs = segsOf(sel);
  const supSegs = segsOf(new Set(supportIds), true);
  const voteSegs = [...cabSegs, ...supSegs.map((s) => ({ ...s, key: `s-${s.key}` })),
    { key: "abstain", seats: vote.abstain, color: "transparent", title: T.segAbstain(sn(vote.abstain)) },
    { key: "against", seats: vote.no, color: AGAINST, title: T.segAgainst(sn(vote.no)) }];
  const empty = vote.outcome === "empty";
  const vk: VerdictKey | null = empty ? null : vote.outcome === "incomplete" ? "none" : t.total >= MAJORITY ? "majority" : vote.outcome === "passes" ? "passes" : "fails";
  const verdict = vk && T.verdict[vk];
  const short = MAJORITY - t.total;
  const cabText = empty ? "" : t.total >= MAJORITY ? T.cabMajority(sn(t.total), t.partial) : T.cabShort(sn(t.total), t.partial, sn(short), MAJORITY);
  const voteLine = T.voteLine(sn(vote.yes), sn(vote.no), vote.abstain ? sn(vote.abstain) : null);
  const status = said && `${said} ${empty ? T.statusEmpty : `${T.statusCabinet(sn(t.total))} ${vk === "majority" ? T.statusMajority(sn(vote.yes)) : vk === "none" ? T.statusNoVerdict : T.statusVote(vk!, sn(vote.yes))}. ${T.statusConflicts(conflicts.length)}`}`;
  const nameOf = (id: string) => { const p = roster.find((x) => x.id === id); return p ? nameIn(p, lang) : selectedContext?.parties.find(p=>p.id===id)?.label ?? id; };

  const choosePoll = (id: string) => {
    setPollId(id);
    try { localStorage.setItem(POLL_KEY, id); } catch {}
  };
  const assignRole = (id: string, role: SupportRole, quiet = false) => { 
    setSel((s) => { const n = new Set(s); if (role === "cabinet") n.add(id); else n.delete(id); return n; });
    setRoles((r) => { const n = { ...r }; if (role === "support" || role === "abstain") n[id] = role; else delete n[id]; return n; });
    if (!quiet) setSaid(T.saidRole(nameOf(id), role));
  };
  const toggle = (id: string) => {
    const on = sel.has(id);
    assignRole(id, on ? "opposition" : "cabinet", true);
    setSaid(T.saidToggle(nameOf(id), on));
  };
  const load = (cabinet: string[], support: string[], abstain: string[] = []) => {
    setSel(new Set(cabinet));
    setRoles(Object.fromEntries([...support.map((p) => [p, "support"]), ...abstain.map((p) => [p, "abstain"])]));
  };
  const closeProfile = useCallback(() => {
    setProfile(null);
    opener.current?.focus();
    opener.current = null;
  }, []);
  const profileParty = profile ? parties.find((p) => p.id === profileIdOf(profile)) : undefined;
  // The preset loads only slips that can be selected in this poll; a list without a figure is named in its note instead.
  const presetIds = preset ? preset.ids.filter((id) => cardsFor(poll).some((p) => p.id === id && (p.coalitionCard === "active" || (poll.results[id]?.seats ?? 0) > 0))) : [];
  const presetOn = preset ? presetIds.length > 0 && sel.size === presetIds.length && presetIds.every((id) => sel.has(id)) : false;
  // On today's seats the government that lost the election has already gone.
  const presetLabel = isNow ? textFrom(dict)("The previous government") : preset ? preset.label[0].toUpperCase() + preset.label.slice(1) : "";
  const isGovernment = arrangementKey("", sel, roles) === arrangementKey("", new Set(sittingCabinet), sittingRoles);
  const asks = isNow && !!deadline && !embedded;
  // The words come with today's Knesset; a page pinned to a saved count keeps its older ones.
  const sendWords = sitting ? NOW_WORDS.send.map((x) => textFrom(dict)(x)) : null;
  /** A phone's own list of apps and people, or a copied link. The government as it stands goes without a line-up, so the link always opens on today's. */
  const send = async () => {
    const url = new URL(window.location.href);
    if (selectedContext) { url.searchParams.set("context", selectedContext.revision); url.searchParams.set("poll", "current"); }
    if (isNow && isGovernment) url.search = "";
    const asked = sendWords && (asks && isGovernment ? textFrom(dict)(NOW_WORDS.survive) : sendWords[2]), text = asked ? `${asked} ${voteLine}` : T.title;
    try {
      if (navigator.share && matchMedia("(pointer: coarse)").matches) { await navigator.share({ title: asked ?? T.title, text, url: url.href }); countShare("link"); return; }
      await navigator.clipboard.writeText(url.href);
      countShare("link");
      setSent(sendWords ? sendWords[1] : T.copied);
      setTimeout(() => setSent(""), 4000);
    } catch (e) { if ((e as Error).name !== "AbortError") setSent(url.href); }
  };
  const atRest = !sel.size && !Object.keys(roles).length;
  // What the reader has changed from today's arrangement, faction by faction. Only on today's seats: other sources have no such starting point.
  const changedFrom = (id: string): SupportRole | undefined => { const today = roleOf(id, SITTING_SET, sittingRoles); return isNow && !atRest && roleOf(id, sel, roles) !== today ? today : undefined; };
  const changes = cardsFor(poll).filter((p) => changedFrom(p.id));
  // Lists outside the cabinet that hold seats here: the ones a reader may give outside support or an abstention.
  const outside = cardsFor(poll).filter((p) => !sel.has(p.id) && (p.coalitionCard !== "out" || (poll.id==="current"||poll.id===RESULTS_ID)&&(poll.results[p.id]?.seats??0)>0) && !seatLabel(p, poll).na && !seatLabel(p, poll).below);
  const keyColor = cabSegs[0]?.color ?? "var(--ink)";

  if(!context&&pollId==="current")return <SeatBasis context={null} lang={lang} pinned={pinned}/>;
  return (
    <div className="cb" data-usage="builder">
      <PageHead as={embedded ? "h2" : "h1"} title={asks ? textFrom(dict)(NOW_WORDS.survive) : T.title} standfirst={asks ? textFrom(dict)(NOW_WORDS.surviveText, mediumDate(deadline!, lang)) : <>{rich(T.standfirst(MAJORITY, KNESSET))}</>}
        aside={
        <label className="poll-pick">{T.pickLabel}
          <select value={pollId} onChange={(e) => choosePoll(e.target.value)}>
            {choices.map((p) => (
              <option key={p.id} value={p.id}>
                {p.id === SITTING_ID ? textFrom(dict)(NOW_WORDS.pick, mediumDate(p.published, lang)) : p.id === "current" && context ? C[context.basis] : p.id === AVERAGE_ID ? PC.finalAverage : p.id === FORECAST_ID ? fill(PC.pickForecast, { date: mediumDate(p.published, lang) }) : `${pollLabel(p, lang)}, ${p.id === RESULTS_ID ? T.pickCount(p.resultState?.freshness === "stale") : mediumDate(p.published, lang)}`}
              </option>
            ))}
          </select>
        </label>
        } />
      <a className="to-result" href="#arrangement-result">{T.skip}</a>
      <p className="sr-only" role="status">{status}</p>

      {selectedContext && <SeatBasis context={selectedContext} lang={lang} pinned={pinned} />}
      {selectedContext && shared.changes.length > 0 && <p className="seat-change-note" role="status">{C.changes}: {shared.changes.map((change) => `${nameOf(change.id)} ${change.change > 0 ? "+" : ""}${change.change}`).join(" · ")}</p>}
      <section className="arrangement-scenarios" aria-label={T.scenariosLabel}>
        {(isNow || (preset && presetIds.length > 0)) && <p>{T.scenariosLead}</p>}
        <div>
          {isNow && NOW_PRESETS.map((x) => (
            <button key={x.label} type="button" className="btn" aria-pressed={arrangementKey("", sel, roles) === arrangementKey("", new Set(x.cabinet), x.roles)} onClick={() => { setSel(new Set(x.cabinet)); setRoles(x.roles); setSaid(T.saidLoaded(textFrom(dict)(x.label))); }}>{textFrom(dict)(x.label)}</button>
          ))}
          {preset && presetIds.length > 0 && (
            <button type="button" className="btn" aria-pressed={presetOn} onClick={() => { load(presetIds, []);  setSaid(T.saidLoaded(presetLabel)); }}>
              {presetLabel}
            </button>
          )}
          <button className="btn reset" type="button" onClick={() => { load([], []);  setSaid(T.saidCleared); }} disabled={atRest}>
            {T.startOver}
          </button>
        </div>
        {isNow && !embedded && <div className="scenario-reading"><p><Link href={editionPath(MAY_9, lang)!}><b>{textFrom(dict)(NOW_WORDS.play)}</b></Link>. {textFrom(dict)(NOW_WORDS.playText)}{call && <> {call}</>}</p></div>}
        {isNow && isGovernment && (
          <div className="scenario-reading">
            <p>{textFrom(dict)(NOW_WORDS.government, mediumDate(governmentInOffice.sworn, lang), governmentInOffice.vote.for, governmentInOffice.vote.against)} <Link href={editionPath("/government/how-it-could-end", lang)!}>{textFrom(dict)(NOW_WORDS.fall)}</Link></p>
          </div>
        )}
        {changes.length > 0 && (
          <div className="scenario-reading">
            <p className="changed-key"><i aria-hidden="true" />{textFrom(dict)(changes.length === 1 ? NOW_WORDS.changed[0] : NOW_WORDS.changed[1], changes.length, changes.map((p) => nameIn(p, lang)).join(comma(lang)))}</p>
          </div>
        )}
        {preset && presetOn && (
          <div className="scenario-reading">
            <p className="thennow">
              {rich(T.thenNow(presetLabel, presetIds.map(nameOf).join(", "), preset.seats, preset.year, sn(t.total), pollPhrase(poll, T, lang, dict)))}
              {preset.note ? <> <Loc v={{ text: preset.note, lang: preset.noteLang ?? "en" }} page={lang} /></> : null}
            </p>
          </div>
        )}
      </section>

      {!isNow && <RedLines poll={poll} lang={lang} fig={sn} />}

      <div className="layout" id="builder">
        <div className={`mobile-arrangement${meterSeen ? " gone" : ""}`} aria-hidden={meterSeen || undefined}>
          <span>{verdict ? <><b>{verdict}</b>. {voteLine}</> : T.noParties}</span>
          <a href="#arrangement-result">{T.viewArrangement}</a>
          <SeatBar className="ma-bar" total={KNESSET} majority={MAJORITY} segments={empty ? [] : voteSegs} />
        </div>
        <div className="blocs">
          <h2 className="sr-only">{isNow ? textFrom(dict)(NOW_WORDS.factions) : T.listsByBloc}</h2>
          {(isNow
            ? sittingGroups.map((x) => ({ id: x.role as string, head: <>{textFrom(dict)(x.label)}</>, has: (p: Party) => x.ids.includes(p.id) }))
            : BLOC_ORDER.map((id) => blocs.find((b) => b.id === id)!).map((b) => ({ id: b.id as string, head: <><span className="sw" style={{ background: blocColorStrip(b.id) }} /><Loc v={blocText(b, lang)} page={lang} /></>, has: (p: Party) => p.bloc === b.id }))
          ).map((group) => (
            <section className="bloc" key={group.id}>
              <h3>{group.head}</h3>
              <div className="slips">
                {cardsFor(poll).filter(group.has).map((p) => (
                  <div key={p.id} className={selectedContext && shared.changes.some((change) => change.id === p.id) ? "seat-changed" : undefined}><Slip dict={dict} context={selectedContext} p={p} poll={poll} on={sel.has(p.id)} onToggle={() => toggle(p.id)} changedFrom={changedFrom(p.id)}
                    role={roleOf(p.id, sel, roles)} onRole={(role) => assignRole(p.id, role)} conflict={conflictIds.has(p.id)}
                    onProfile={(el) => { opener.current = el; setProfile(p.id); }} lang={lang} /></div>
                ))}
              </div>
            </section>
          ))}
          {unknown.length > 0 && <section className="seat-unknown"><h3>{C.unknown}</h3>{unknown.map((row) => <p key={row.id}><b>{row.label}</b> · {row.seats} {C.seats} <select aria-label={row.label} value={roleOf(row.id, sel, roles)} onChange={(event) => assignRole(row.id, event.target.value as SupportRole)}>{(Object.keys(ROLE_LABELS) as SupportRole[]).map((role) => <option key={role} value={role}>{T.roles[role]}</option>)}</select></p>)}</section>}
        </div>

        <aside className="panel" id="arrangement-result" tabIndex={-1}>
          <h2 className="sr-only">{T.yourCoalition}</h2>
          <div className="meter" ref={meterRef}>
            <p className="verdict">
              {verdict ? <><b className={vk === "fails" || vk === "none" ? "" : "maj"}>{verdict}</b><span>{voteLine}</span></> : <span className="none">{T.noParties}</span>}
            </p>
            {sel.size > 0 && (
              <div className="share">
                <button className="btn" type="button" onClick={send}>{sendWords ? sendWords[0] : T.copyLink}</button>
                <span role="status">{sent}</span>
              </div>
            )}
            <div className="mrow">
              <span className="ml">{T.cabinetRow}</span>
              <span className="mv">{cabText}</span>
              <SeatBar size="l" segments={cabSegs} label={T.cabLabel(cabText, MAJORITY, KNESSET)} />
            </div>
            {/* The vote row appears only once a list outside the cabinet supports or abstains (Daniel, 2026-10-07): until then it repeats the cabinet. */}
            {outsideRoles && <div className="mrow">
              <span className="ml">{T.voteRow}</span>
              <span className="mv">{empty ? "" : supportIds.length ? T.voteWithSupport(sn(t.total), sn(vote.yes - t.total)) : vote.abstain ? T.voteAbstaining(sn(vote.abstain)) : T.voteCabinetOnly}</span>
              <SeatBar size="l" segments={empty ? [] : voteSegs} label={empty ? T.voteLabelEmpty : T.voteLabel(voteLine, verdict!)} />
              <p className="mnote">{T.voteRowNote}</p>
            </div>}
            {outsideRoles && <p className="fig-key mkey">
              <span><i className="k" style={{ background: keyColor }} />{T.keyCabinet}</span>
              <span><i className="k" style={{ background: supportFill(supSegs[0] ? partyColor(supSegs[0].key) : "var(--ink)") }} />{T.keyHatched}</span>
              <span><i className="k k-gap" />{T.keyAbstains}</span>
              <span><i className="k" style={{ background: AGAINST }} />{T.keyAgainst}</span>
            </p>}
          </div>
          <div className="pbody">
          {t.groupNote && <p className="naflag">{t.groupNote}</p>}
          {!vote.complete && !empty && <p className="naflag">{vote.crossed ? T.crossed : ""}{vote.notReported.length ? T.notReported(vote.notReported.map((p) => nameIn(p, lang))) : ""}{T.accounted(sn(vote.represented))}</p>}
          <Warns warns={warns} lang={lang} dict={dict} outcomes={isNow} />
          {voteNeeded.length > 0 && <p className="needed">{T.needed(voteNeeded.map(nameOf))}</p>}
          {sel.size > 0 && outside.length > 0 && (
            <section className="outside" aria-labelledby="outside-h">
              <h3 id="outside-h">{T.outsideHead}</h3>
              <p className="fig-note">{T.outsideNote}</p>
              <div className="chips">
                {outside.map((p) => {
                  const r = roleOf(p.id, sel, roles);
                  return (
                    <button key={p.id} type="button" className={`pchip r-${r}${changedFrom(p.id) ? " changed" : ""}`} style={fillVars(p)} onClick={() => assignRole(p.id, OUTSIDE_NEXT[r])}>
                      <i className="k" style={{ background: r === "support" ? supportFill(partyColor(p.id)) : r === "abstain" ? "transparent" : AGAINST }} aria-hidden="true" />
                      <span><Loc v={partyText(p, "name", lang)} page={lang} /></span>
                      <small>{T.outsideWord[r]}</small>
                    </button>
                  );
                })}
              </div>
            </section>
          )}
          <ul className="list">
            {t.chosen.length ? (
              t.chosen.map((p) => (
                <li key={p.id}>
                  <span className="sw" style={{ background: partyColor(p.id) }} />
                  <Loc v={partyText(p, "name", lang)} page={lang} />
                  <span className="v">{seatLabel(p, poll, T).txt}</span>
                </li>
              ))
            ) : (
              <li className="empty">{T.listEmpty}</li>
            )}
          </ul>
          {stances && <Governing sel={cooperation} parties={roster} poll={poll} map={stances} unstated={unstated} withOutsideSupport={supportIds.length > 0} />}
          <details className="confidence">
            <summary>{T.confidenceSummary}</summary>
            {vote.approximate && <p className="naflag">{T.approximate}</p>}
            <p className="callout">{T.confidenceNote}</p>
            <p className="fig-src">{T.lawLinks.map((l, i) => <Fragment key={l.href}>{i > 0 && "; "}<a href={l.href}>{l.text}</a></Fragment>)}.</p>
          </details>
          <details className="arrangement-history"><summary><Loc v={scenarioText(HISTORY, "title", lang)} page={lang} /></summary><p><Loc v={scenarioText(HISTORY, "text", lang)} page={lang} /></p><a href={HISTORY.url}><En page={lang}>{HISTORY.source}</En></a></details>
          <div className="callout">
            <p>{T.pledgeCallout}</p>
            <p>{T.courtCallout}</p>
          </div>
          </div>
        </aside>
      </div>
      {!embedded && next}
      {isNow && <PledgeRecord dict={dict} lang={lang} />}
      {!selectedContext && <PollNote poll={poll} lang={lang} dict={dict} />}
      <p><Link href={editionPath(`/export/coalition?${writeRoles(new URLSearchParams({poll:poll.id,...(selectedContext ? {context:selectedContext.revision} : {})}),sel,roles,allPartyIds)}`,lang)!}>{T.exportLink}</Link></p>

      {profileParty && <Drawer context={selectedContext} party={profileParty} onClose={closeProfile} lang={lang} />}
    </div>
  );
}
