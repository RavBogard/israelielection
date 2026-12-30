"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import type { TownGroup, VoterBloc, VoterTownsResponse } from "@/lib/voters";

const TITLES: Record<string, string> = {
  haredim: "Haredi cities",
  "palestinian-citizens": "Arab cities",
  druze: "Druze villages",
  "russian-speakers": "Cities with many Russian speakers",
  masorti: "Development towns",
  "religious-zionists": "Religious Zionist towns",
  settlers: "The largest West Bank settlements",
  secular: "Mostly secular cities",
};
const BLOCS: [VoterBloc, string][] = [["net", "Netanyahu bloc"], ["opp", "Anti-Netanyahu bloc"], ["arab", "Arab-led lists"]];
const pct = (n: number) => `${Math.round(n * 100)}%`;

const Bar = ({ year, g, i }: { year: number; g: TownGroup; i: 0 | 1 }) => (
  <div className="vt-bar-row">
    <span className="vt-year">{year}</span>
    <div className="vt-bar" role="img" aria-label={`${year}: ${BLOCS.map(([id, name]) => `${name} ${pct(g.blocs[i][id])}`).join(", ")}`}>
      {BLOCS.map(([id]) => {
        const v = g.blocs[i][id];
        return v > 0 && <i key={id} className={`vt-${id}`} style={{ width: `${v * 100}%` }}>{v >= 0.12 && pct(v)}</i>;
      })}
    </div>
    <span className="vt-turnout">{pct(g.turnout[i])}</span>
  </div>
);

export default function TownGroups({ names }: { names: Record<string, string> }) {
  const [data, setData] = useState<VoterTownsResponse | null>(null);
  useEffect(() => {
    const c = new AbortController();
    fetch("/api/voter-towns", { signal: c.signal })
      .then((r) => r.json() as Promise<VoterTownsResponse>)
      .then(setData)
      .catch(() => { if (!c.signal.aborted) setData({ state: "unavailable" }); });
    return () => c.abort();
  }, []);
  if (!data) return <p role="status" className="fig-note">Loading the town results.</p>;
  if (data.state === "unavailable")
    return <p role="status" className="fig-note">The town results are not available right now. Each <Link href="/communities">community page</Link> shows how its towns voted from 2019 to 2022.</p>;
  return (
    <div className="vt-groups">
      {Object.keys(TITLES).map((slug) => data.groups.find((g) => g.slug === slug)).filter((g): g is TownGroup => !!g).map((g) => (
        <section key={g.slug} className="vt-group">
          <h3 className="sec-h3"><Link href={`/communities/${g.slug}`}>{TITLES[g.slug]}</Link></h3>
          <div className="vt-bar-head" aria-hidden="true"><span>Share of the vote</span><span>Turnout</span></div>
          <Bar year={2022} g={g} i={0} />
          <Bar year={2026} g={g} i={1} />
          <p className="fig-note">Largest lists: {g.top.map((l) => `${names[l.id] ?? l.id} ${pct(l.share)}`).join(", ")}.</p>
          <details className="vt-towns"><summary>{g.towns.length} towns counted</summary><p>{g.towns.join(", ")}</p></details>
        </section>
      ))}
    </div>
  );
}
