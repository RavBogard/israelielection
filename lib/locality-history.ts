import { currentElection, electionByRef } from "./political-record/elections";
import { hasCamps } from "./camps";
import type { Places, VoteMapElection } from "./votemap";
import {mapMode,type MapMode} from "./votemap-visual";
export const HISTORY_ELECTIONS = ["2019a", "2019b", "2020", "2021", "2022"] as const;
/** Whether the government view covers an election id: the current election and 2022. */
export const campElection = (id: string) => id === "2022" || (id === currentElection().id && hasCamps(currentElection().electionDay));
/** With no election named the map opens on the current one; with no list or view named, on the government view. */
export function readMapState(q: URLSearchParams, places?: Places, election?: VoteMapElection) {
  const requested = q.get("election") ?? currentElection().id;
  const current = electionByRef(requested);
  const id = current ? current.id : HISTORY_ELECTIONS.includes(requested as typeof HISTORY_ELECTIONS[number]) ? requested : "2022";
  const raw = q.get("locality"); const code = raw && /^\d{1,5}$/.test(raw) ? Number(raw) : null;
  const locality = code && (!places || places[code]) && code !== 9999 && code !== 99999 ? code : null;
  const list = q.get("list") ?? "Likud";
  const wanted = q.has("mode") || q.has("list") ? mapMode(q.get("mode")) : "government";
  return { election: id, locality, mode: wanted === "government" && !campElection(id) ? "single" as const : wanted, list: election && election.id === id ? election.lists.find((l) => l.name === list)?.name ?? election.lists[0].name : list };
}
export function mapHref(election: string, list: string, locality: number | null, mode:MapMode="single") {
  const q = new URLSearchParams({ election, list }); if (locality !== null) q.set("locality", String(locality)); if(mode!=="single")q.set("mode",mode);return `/vote-map?${q}`;
}
/** Join by locality code only; keep each election's original lists, never reuse a ballot letter as party identity. */
export function localityHistory(elections: VoteMapElection[], code: number) {
  return [...elections].sort((a,b) => a.date.localeCompare(b.date)).map((election) => {
    const row = election.rows.find((r) => r[0] === code);
    return { election, row: row ?? null, turnout: row && row[1] > 0 ? row[2] / row[1] : null, lists: row ? election.lists.map((list,i) => ({ ...list, votes: row[4+i], share: row[3] > 0 ? row[4+i] / row[3] : null })).sort((a,b) => b.votes-a.votes) : [] };
  });
}
