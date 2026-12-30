"use client";
import { CURRENT_LIST_NAMES } from "@/lib/votemap-visual";
import { CAMP_LETTERS } from "@/lib/camps";
import { currentElection } from "@/lib/political-record/elections";
import results from "@/data/results.json";
import { Bars, SideKey } from "./SideBars";
import { useTowns } from "./useTowns";

const letters = Object.fromEntries(Object.entries(results.letters).map(([l, id]) => [id, l]));
const ROLE = { coalition: "in the coalition", byachad: "whose members have since split", raam: "supports it from outside", jl: "abstained on it", opposition: "in opposition" } as const;
const roleOf = (id: string) => {
  const side = (Object.entries(CAMP_LETTERS[currentElection().electionDay]) as [keyof typeof ROLE, readonly string[]][]).find(([, ls]) => ls.includes(letters[id]));
  return side ? ROLE[side[0]] : "outside the Knesset";
};

export default function CommunitySides({ slug }: { slug: string }) {
  const data = useTowns();
  const g = data?.state === "ready" ? data.groups.find((x) => x.slug === slug) : undefined;
  if (!g) return <p className="fig-note" role="status">{data ? "The town results are not available right now." : "Loading the town results."}</p>;
  return (
    <figure className="gv-fig">
      <SideKey />
      <Bars g={g} />
      <p className="gv-lists">Largest lists in 2026: {g.top.map((l, i) => <span key={l.id}>{i > 0 && "; "}<b>{CURRENT_LIST_NAMES[l.id] ?? l.id} {Math.round(l.share * 100)}%</b>, {roleOf(l.id)}</span>)}.</p>
      <p className="fig-note">How {g.towns.length} towns voted, not how the whole community voted: {g.towns.join(", ")}. 2022 votes are grouped by where each party&apos;s successor stands today. B&apos;Yachad&apos;s 2026 votes are shown apart: six of the members it elected joined Yashar!, five sit in the coalition as Yesh Atid, and Naftali Bennett is in opposition. Yesh Atid ran alone in 2022, so its votes that year count with the coalition. Source: Central Elections Committee files by locality.</p>
    </figure>
  );
}
