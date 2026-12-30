"use client";
import Link from "next/link";
import { TOWN_GROUP_TITLES } from "@/lib/town-group-titles";
import { useTowns } from "./useTowns";

const pct = (n: number) => `${(n * 100).toFixed(1)}%`;

/** One list's three strongest town groups in 2026, against its national share. */
export default function PartnerTowns({ id, name, national }: { id: string; name: string; national: number }) {
  const data = useTowns();
  const top = data?.state === "ready" ? data.groups.map((g) => ({ slug: g.slug, share: g.lists[id] ?? 0 })).sort((a, b) => b.share - a.share).slice(0, 3) : [];
  const rows = [...top.map((t) => ({ key: t.slug, label: <Link href={`/communities/${t.slug}`}>{TOWN_GROUP_TITLES[t.slug]}</Link>, share: t.share })), { key: "national", label: <>All voters</>, share: national }];
  return (
    <div className="gv-towns">
      <p className="gv-cap">{name}: share of the 2026 vote</p>
      <ul>
        {rows.map((r) => (
          <li key={r.key} className={r.key === "national" ? "nat" : undefined}>
            <span>{r.label}</span>
            <span className="gv-track" aria-hidden="true"><i style={{ width: `${r.share * 100}%` }} /></span>
            <b>{pct(r.share)}</b>
          </li>
        ))}
      </ul>
      {!top.length && <p className="fig-note" role="status">{data ? "The town results are not available right now." : "Loading the town results."}</p>}
    </div>
  );
}
