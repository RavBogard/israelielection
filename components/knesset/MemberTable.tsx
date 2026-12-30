"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { Cast } from "@/lib/knesset";

export type Cell = Cast | "none" | "notYet";
export type MemberRow = { id: number; name: string; href: string; latin: boolean; alt: string; cells: Cell[]; broke: number[]; note: string | null; /** Null for a member who has not yet had a vote to cast. */ recorded: string | null };
export type MemberGroup = { id: string; anchors: string[]; name: string; role: string; /** The party's own fill, outlined in its side's colour. */ fill: React.CSSProperties; roleLabel: string; count: string; rows: MemberRow[]; left: string | null };
export type MemberTableText = { search: string; party: string; all: string; onlyBroke: string; member: string; empty: string; cast: Record<Cell, string>; brokeKey: string };

/** The mark for one vote. For is solid, against open, abstained a bar, present a dot; an empty cell is no vote recorded. */
export function Mark({ cell }: { cell: Cell }) {
  return <span className={`kn-m ${cell}`} aria-hidden="true" />;
}

/** The 120 members by party against the votes, with a name search and two filters. Everything is in the page without a script. */
export default function MemberTable({ groups, columns, shown, t }: { groups: MemberGroup[]; columns: { n: string; title: string }[]; /** The "N members shown" line for 0 to 120. */ shown: string[]; t: MemberTableText }) {
  const [q, setQ] = useState(""), [party, setParty] = useState(""), [broke, setBroke] = useState(false);
  const visible = useMemo(() => {
    const needle = q.trim().toLocaleLowerCase();
    return groups.filter((g) => !party || g.id === party)
      .map((g) => ({ ...g, rows: g.rows.filter((r) => (!broke || r.broke.length > 0) && (!needle || `${r.name} ${r.alt}`.toLocaleLowerCase().includes(needle))) }))
      .filter((g) => g.rows.length > 0);
  }, [groups, q, party, broke]);
  const total = visible.reduce((n, g) => n + g.rows.length, 0), filtered = q.trim() !== "" || broke;
  return (
    <div className="kn-members" data-usage="members">
      <div className="kn-tools">
        <label><span>{t.search}</span><input type="search" value={q} onChange={(e) => setQ(e.target.value)} autoComplete="off" /></label>
        <label><span>{t.party}</span>
          <select value={party} onChange={(e) => setParty(e.target.value)}><option value="">{t.all}</option>{groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</select>
        </label>
        <label className="kn-check"><input type="checkbox" checked={broke} onChange={(e) => setBroke(e.target.checked)} /><span>{t.onlyBroke}</span></label>
      </div>
      <ul className="kn-key">
        {(["for", "against", "abstained", "present", "none", "notYet"] as const).map((c) => <li key={c}><Mark cell={c} />{t.cast[c]}</li>)}
        <li><span className="kn-hl"><Mark cell="against" /></span>{t.brokeKey}</li>
      </ul>
      <p className="kn-count" role="status">{total ? shown[total] : t.empty}</p>
      {total > 0 && (
        <table className="kn-table">
          <thead><tr><th scope="col">{t.member}</th>{columns.map((c) => <th key={c.n} scope="col" title={c.title}><a href={`#vote-${c.n}`} aria-label={`${c.n}: ${c.title}`}>{c.n}</a></th>)}</tr></thead>
          {visible.map((g) => (
            <tbody key={g.id}>
              <tr className="kn-group"><th scope="rowgroup" colSpan={columns.length + 1}>{g.anchors.map((a) => <span key={a} id={a} className="kn-anchor" />)}<span className={`gg-sw pstroke gg-${g.role}`} style={g.fill} aria-hidden="true" />{g.name} <b>{g.count}</b> <small>{g.roleLabel}</small></th></tr>
              {g.rows.map((r) => (
                <tr key={r.id}>
                  <th scope="row"><Link href={r.href} prefetch={false}><bdi lang={r.latin ? "en" : undefined}>{r.name}</bdi></Link><small>{[r.recorded, r.note].filter(Boolean).join(". ")}</small></th>
                  {r.cells.map((c, i) => (
                    <td key={columns[i].n} className={r.broke.includes(i) ? "kn-hl" : undefined} title={`${columns[i].title}: ${t.cast[c]}`}>
                      <Mark cell={c} /><span className="kn-sr">{t.cast[c]}{r.broke.includes(i) && `, ${t.brokeKey}`}</span>
                    </td>
                  ))}
                </tr>
              ))}
              {g.left && !filtered && <tr className="kn-left"><td colSpan={columns.length + 1}>{g.left}</td></tr>}
            </tbody>
          ))}
        </table>
      )}
    </div>
  );
}
