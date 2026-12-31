import { readFile } from "node:fs/promises";
import path from "node:path";
import type { NextRequest } from "next/server";
import { CAMPS, campLead, campRow, type Camp } from "@/lib/camps";
import { readCertifiedLocalities } from "@/lib/certified-localities";
import { canWrite, frame, roomFor, written } from "@/lib/hall/picture";
import { LANGS, type Lang } from "@/lib/i18n";
import { mapText } from "@/lib/i18n/vote-map";
import { governmentMapText } from "@/lib/i18n/vote-map-government";
import { decodeArcs, project, ringsOf, type Places, type Topology, type VoteMapElection } from "@/lib/votemap";
import { voteMarkers } from "@/lib/votemap-visual";

const file = async <T,>(name: string) => JSON.parse(await readFile(path.join(process.cwd(), "public/vote-map", name), "utf8")) as T;
const COLOR: Record<Camp, string> = { coalition: "#c2521c", byachad: "#2f363d", raam: "#259b74", jl: "#852b80", opposition: "#2c62b5" };
const SHADE = [0.6, 0.8, 1];
const TITLE: Partial<Record<Lang, string>> = { en: "How every town voted", he: "איך הצביע כל יישוב", de: "So hat jeder Ort gewählt", fr: "Comment chaque localité a voté" };
/** From the northern border to just south of Beersheba, where nearly every voter lives. */
const [WEST, NORTH] = project([34.15, 33.36]), [EAST, SOUTH] = project([35.95, 31.08]);

/** The vote map's preview picture: the same towns in 2022 and 2026, colored by the side of today's government that came first. */
export async function GET(req: NextRequest) {
  const lang = LANGS.find((l) => l === req.nextUrl.searchParams.get("lang")) ?? ("en" as Lang), title = TITLE[lang] ?? TITLE.en!, { width: W, height: H } = roomFor(lang, title, true), g = governmentMapText(lang), key = canWrite(lang) ? 30 : 0;
  const [before, places, topo, now] = await Promise.all([file<VoteMapElection>("2022.json"), file<Places>("places.json"), file<Topology>("boundaries.topo.json"), readCertifiedLocalities().catch(() => null)]);
  const elections = now ? [before, now] : [before], high = H - 34 - key, scale = high / (SOUTH - NORTH), wide = (EAST - WEST) * scale, gap = 40, left = (W - elections.length * wide - (elections.length - 1) * gap) / 2;
  const at = (x: number, y: number) => [Math.round((x - WEST) * scale * 2) / 2, Math.round((y - NORTH) * scale * 2) / 2];
  const arcs = decodeArcs(topo), land = topo.objects.merged.geometries.flatMap((g) => ringsOf(g, arcs)).map((ring) => {
    const points = ring.map((p) => at(...project(p)).join(" ")).filter((p, i, all) => p !== all[i - 1]);
    return points.length > 2 ? `M${points.join("L")}Z` : "";
  }).join("");
  const shown = new Set<Camp>(), maps = elections.map((e) => {
    const rows = new Map(e.rows.map((r) => [r[0], r])), { markers } = voteMarkers(e, places), most = Math.max(...markers.map((m) => m.valid));
    return markers.sort((a, b) => b.valid - a.valid).flatMap((m) => {
      const lead = campLead(campRow(e, rows.get(m.code))), [cx, cy] = at(m.x, m.y);
      if (lead) shown.add(lead.camp);
      return lead && cy < high ? [<circle key={m.code} cx={cx} cy={cy} r={Math.max(1.3, 25 * Math.sqrt(m.valid / most))} fill={COLOR[lead.camp]} fillOpacity={SHADE[lead.step]} stroke="#ffffff" strokeWidth={0.6} />] : [];
    });
  });
  return frame({
    lang, when: mapText(lang).title, title, width: W, height: H, single: true,
    body: [key > 0 && <div key="key" style={{ position: "absolute", top: 0, left: (W - 960) / 2, width: 960, display: "flex", flexDirection: lang === "he" ? "row-reverse" : "row", justifyContent: "center", fontFamily: lang === "he" ? "Frank Ruhl Libre" : "Public Sans", fontWeight: lang === "he" ? 700 : 600, fontSize: 16, lineHeight: 1 }}>{CAMPS.filter((c) => shown.has(c)).map((c) => <div key={c} style={{ display: "flex", alignItems: "center", margin: "0 10px" }}><div style={{ width: 13, height: 13, borderRadius: 7, background: COLOR[c], margin: "0 6px" }} />{written(lang, g[c])}</div>)}</div>, ...elections.map((e, i) => (
      <div key={e.date} style={{ position: "absolute", left: left + i * (wide + gap), top: key, width: wide, display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ display: "flex", height: 34, fontWeight: 700, fontSize: 30, lineHeight: 1 }}>{e.date.slice(0, 4)}</div>
        <svg width={wide} height={high} viewBox={`0 0 ${wide} ${high}`}><path d={land} fill="#dcdbd7" stroke="#dcdbd7" strokeWidth={1} />{maps[i]}</svg>
      </div>
    ))],
  });
}
