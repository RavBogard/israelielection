import { factionName } from "@/components/gov-graphics/names";
import { factionsByRole } from "@/components/gov-graphics/paint";
import { mediumDate } from "./format";
import { places, type Seat, type Stop } from "./hall/build";
import { COLOR, ORDER } from "./hall/colors";
import { brokeRanks, castOf, couldVote, votes, voteUrl } from "./knesset";
import { placeSeats, tally, type Place, type Side } from "./seat-sides";
import type { Weekly } from "./weekly";

/**
 * The week in 120 seats: where each seat goes in each of the week's votes. Worked out here, on the server, so that the
 * page sends only positions (components/weekly/WeekSeats.tsx moves them) and the preview picture agrees with the page.
 */
export type Step = {
  vote: number; when: string; title: string; text: string; source: string; count: Record<Side, number>;
  /** One entry a seat, in the same order in every step; ringed if the member voted against their own side. */
  at: Place[];
  key: { side: Side; parties: { name: string; color: string; seats: number }[] }[];
};

/** A vote to bring the government down is a break with one's side even where the party set no line, as when its other members stayed out. */
const inGovernment = new Set(factionsByRole("coalition").map((f) => f.id));
const rank = (faction: string) => { const i = ORDER.indexOf(faction); return i < 0 ? ORDER.length : i; };
/** The 120 places on the day of a vote, by party. A member who took over a seat stands in the same place as the one who left it. */
function house(id: number) {
  const v = votes.find((x) => x.id === id);
  if (!v) return null;
  const sat = places().map((line, k) => ({ k, m: line.find((m) => castOf(v, m.id)) ?? line.find((m) => couldVote(v, m)) ?? line[0] }));
  return { v, sat: sat.sort((a, b) => rank(a.m.faction) - rank(b.m.faction) || a.k - b.k).map(({ m }) => { const c = castOf(v, m.id); return { m, cast: c, side: (c === "for" || c === "against" ? c : "out") as Side, broke: (brokeRanks(v, m) || (v.kind === "noConfidence" && c === "for" && inGovernment.has(m.faction)) ? 1 : 0) as 0 | 1 }; }) };
}

export function weekSteps(w: Weekly): { colors: string[]; steps: Step[] } | null {
  const found = (w.seats ?? []).flatMap((s) => { const h = house(s.vote); return h ? [{ s, ...h }] : []; });
  if (!found.length) return null;
  const steps = found.map(({ s, v, sat }): Step => {
    const count = tally(sat.map((x) => x.side)), at = placeSeats(sat.map((x) => ({ side: x.side, ring: x.broke === 1 })));
    const key = (["for", "against", "out"] as const).filter((side) => count[side]).map((side) => ({ side, parties: [...new Set(sat.filter((x) => x.side === side).map((x) => x.m.faction))].map((f) => ({ name: factionName(f, "en"), color: COLOR[f] ?? COLOR.none, seats: sat.filter((x) => x.side === side && x.m.faction === f).length })) }));
    return { vote: v.id, when: mediumDate(v.at.slice(0, 10)), title: s.title, text: s.text, source: voteUrl(v.id), count, at, key };
  });
  return { colors: found[0].sat.map((x) => COLOR[x.m.faction] ?? COLOR.none), steps };
}

/** One of the week's votes in the form the preview pictures are drawn from (lib/hall/picture.tsx). */
export function weekStop(w: Weekly, step = 0): Stop | null {
  const s = w.seats?.[step], h = s && house(s.vote);
  if (!h) return null;
  const C = { for: "f", against: "a", abstained: "b", present: "p" } as const, date = h.v.at.slice(0, 10);
  return { id: `v${h.v.id}`, kind: "vote", date, era: "now", lab: "", when: mediumDate(date), t: w.title, s: "", txt: [], src: [], seats: h.sat.map((x, i): Seat => [i, String(x.m.id), x.m.faction, x.cast ? C[x.cast] : "n", x.broke]) };
}
