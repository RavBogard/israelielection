"use client";

import { quietPush } from "@/lib/quiet-history";
import { countShare } from "@/lib/usage";
import { currentElection } from "@/lib/political-record/elections";
import { useEffect, useMemo, useRef, useState } from "react";
import "./votemap.css";
import { editionPath } from "@/lib/i18n";
import { localFigure } from "@/lib/i18n/figures";
import { useLang } from "@/lib/i18n/lang";
import { mapText, mapMessage, mapDate } from "@/lib/i18n/vote-map";
import type { Lang } from "@/lib/i18n";
import LocalityHistory from "./LocalityHistory";
import ChangeMap from "./ChangeMap";
import SideMaps from "./SideMaps";
import { campElection, readMapState, mapHref } from "@/lib/locality-history";
import { CAMPS, campLead, campRow, campVotes, changeVotes, type Camp, type CampVotes } from "@/lib/camps";
import { governmentMapText, type GovernmentMapText } from "@/lib/i18n/vote-map-government";
import {
  BINS,
  binOf,
  decodeArcs,
  pathOf,
  project,
  ringsOf,
  type Places,
  type Topology,
  type VoteMapElection,
} from "@/lib/votemap";
import {
  localLeader,
  listColor,
  voteMix,
  voteMarkers,
  visibleVoteMarkers,
  markerRadius,
  wedgePath,
  rampDeep,
  OTHER_COLOR,
  type MapMode,
  type VoteSlice,
} from "@/lib/votemap-visual";

/*
 * The vote map: one list's share of the valid vote in each locality, for one election.
 * Three user-approved views: one-list share, proportional vote-mix markers and local plurality.
 * Special-envelope votes have no locality and get their own national bar (ruling 100).
 * The West Bank is outlined from OCHA's boundary file; settlements are drawn like any
 * other locality, with a note on who votes (ruling 99).
 */

export const ELECTIONS = [
  { id: "2022", label: "Nov 2022", date: "2022-11-01" },
  { id: "2021", label: "Mar 2021", date: "2021-03-23" },
  { id: "2020", label: "Mar 2020", date: "2020-03-02" },
  { id: "2019b", label: "Sep 2019", date: "2019-09-17" },
  { id: "2019a", label: "Apr 2019", date: "2019-04-09" },
] as const;
/** The gated layer for the current election: its map id is the registry id; ?election=2026 is an alias (readMapState). */
const GEO_ID = currentElection().id;
type Shape = { code: number; d: string; box: [number, number, number, number] };
type Context = { westBank: number[][][]; gaza: number[][][] };
type View = { x: number; y: number; w: number; h: number };

/** Shares and counts as the reader's language writes them. For text only: a bar's width takes the plain number. */
const figures = (lang: Lang) => ({
  pct: (x: number, dp = 1) => localFigure(`${(x * 100).toFixed(dp)}%`, lang),
  num: (n: number) => localFigure(n.toLocaleString("en-US"), lang),
});

export function leaderText(mix: VoteSlice[] | null, lang: Lang = "en") {
  const t = mapText(lang),
    { pct } = figures(lang),
    l = localLeader(mix);
  return l.status === "named"
    ? mapMessage(t.lead, l.names[0], pct(l.share!))
    : l.status === "tie"
      ? mapMessage(t.leadTie, l.names.join(" / "), pct(l.share!))
      : l.status === "unresolved"
        ? t.unresolved
        : t.noValid;
}
function MixBar({
  mix,
  label,
  lang,
}: {
  mix: VoteSlice[] | null;
  label: string;
  lang: Lang;
}) {
  const t = mapText(lang),
    { pct } = figures(lang),
    name = (s: VoteSlice) => (s.other ? t.other : s.name);
  return (
    <div>
      <p className="vm-k">{label}</p>
      {mix ? (
        <div
          className="vm-mixbar"
          role="img"
          aria-label={mix.map((s) => `${name(s)}: ${pct(s.share)}`).join(", ")}
        >
          {mix
            .filter((s) => s.votes > 0)
            .map((s) => (
              <span
                key={s.name}
                style={{ width: `${s.share * 100}%`, background: s.color }}
                title={`${name(s)}: ${pct(s.share)}`}
              />
            ))}
        </div>
      ) : (
        <p>{t.notAvailable}</p>
      )}
    </div>
  );
}

async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  return res.json() as Promise<T>;
}

function boxOf(rings: [number, number][][]): [number, number, number, number] {
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const r of rings)
    for (const p of r) {
      const [x, y] = project(p);
      [x0, y0, x1, y1] = [
        Math.min(x0, x),
        Math.min(y0, y),
        Math.max(x1, x),
        Math.max(y1, y),
      ];
    }
  return [x0, y0, x1, y1];
}

/** A town's circle: area by valid votes, growing slowly as the reader zooms in so neighbours separate. */
const townRadius = (valid: number, max: number, unit: number, scale: number) => Math.max(1.5 * unit, markerRadius(valid, max, unit) * Math.min(2, scale ** -0.35));

/** One year's votes as a bar of camps, with the shares written under it: colour never carries them alone. */
function CampBar({ v, label, g }: { v: CampVotes | null; label: string; g: GovernmentMapText }) {
  const { pct } = figures(useLang());
  if (!v) return null;
  const parts = [...CAMPS, "none" as const].map((c) => ({ c, share: v[c] / v.valid })).filter((p) => p.share > 0);
  return (
    <div className="vm-camp">
      <b>{label}</b>
      <div className="vm-campbar" aria-hidden="true">{parts.map((p) => <i key={p.c} className={`vm-c-${p.c}`} style={{ width: `${p.share * 100}%` }} />)}</div>
      <p>{parts.filter((p) => p.share >= 0.0005).map((p, i) => <span key={p.c}>{i > 0 && ", "}{g[p.c as Camp | "none"]} {pct(p.share)}</span>)}</p>
    </div>
  );
}

/** The 30 largest towns by valid votes, ordered by how far the share for the coalition parties and B'Yachad moved. */
function Moves({ then, now, places, g, town, onPick }: { then: VoteMapElection; now: VoteMapElection; places: Places; g: GovernmentMapText; town: string; onPick: (code: number) => void }) {
  const lang = useLang(), { pct } = figures(lang);
  const before = new Map(then.rows.map((r) => [r[0], r]));
  const rows = [...now.rows].sort((a, b) => b[3] - a[3]).slice(0, 30).flatMap((r) => {
    const a = campRow(then, before.get(r[0])), b = campRow(now, r);
    return a && b ? [{ code: r[0], then: changeVotes(a, "government") / a.valid, now: changeVotes(b, "government") / b.valid }] : [];
  }).sort((a, b) => b.now - b.then - (a.now - a.then));
  return (
    <details className="vm-table">
      <summary>{g.moves}</summary>
      <div className="vm-tw" role="region" tabIndex={0} aria-label={g.moves}>
        <table>
          <thead><tr><th scope="col">{town}</th><th scope="col">{then.date.slice(0, 4)}</th><th scope="col">{now.date.slice(0, 4)}</th><th scope="col">{g.change}</th></tr></thead>
          <tbody>
            {rows.map((r) => {
              const d = (r.now - r.then) * 100;
              return (
                <tr key={r.code}>
                  <th scope="row"><button type="button" onClick={() => onPick(r.code)}>{places[r.code]?.[0] || r.code}</button></th>
                  <td>{pct(r.then)}</td><td>{pct(r.now)}</td><td><bdi dir="ltr">{mapMessage(g.points, localFigure(`${d >= 0 ? "+" : "−"}${Math.abs(d).toFixed(1)}`, lang))}</bdi></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="fig-note">{g.movesNote}</p>
    </details>
  );
}

export default function VoteMap() {
  const lang = useLang(),
    { pct, num } = figures(lang),
    t = mapText(lang),
    m = mapMessage,
    g = governmentMapText(lang),
    MODE_LABELS: Record<MapMode, string> = { government: g.view, single: t.single, mix: t.mix, leader: t.leader };
  const href = (path: string) => editionPath(path, lang) ?? path;
  const BIN_LABELS = [
    `< 2%`,
    ...BINS.map((b, i) =>
      i < BINS.length - 1
        ? `${b * 100}–${BINS[i + 1] * 100}%`
        : `≥ ${b * 100}%`,
    ),
  ];
  const [geography, setGeography] = useState<VoteMapElection | null>(null);
  const [geographyFailed, setGeographyFailed] = useState(false);
  const [shapes, setShapes] = useState<Shape[] | null>(null);
  const [context, setContext] = useState<{ wb: string; gaza: string } | null>(
    null,
  );
  const [places, setPlaces] = useState<Places | null>(null);
  const [cache, setCache] = useState<Record<string, VoteMapElection>>({});
  const [electionId, setElectionId] = useState<string>(GEO_ID);
  const [listName, setListName] = useState<string>("Likud");
  const [mode, setMode] = useState<MapMode>("government");
  const [mapSize, setMapSize] = useState({ w: 600, h: 700 });
  const [selected, setSelected] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);
  const [hover, setHover] = useState<number | null>(null);
  const [error, setError] = useState(false);
  const [view, setView] = useState<View | null>(null);
  const [query, setQuery] = useState("");
  const [home, setHome] = useState<View | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  const drag = useRef<{
    x: number;
    y: number;
    view: View;
    moved: boolean;
  } | null>(null);
  const moved = useRef(false);
  // Touch: one finger scrolls the page (touch-action: pan-y); two move and zoom the map from where they started.
  const touches = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{
    view: View;
    mid: [number, number];
    dist: number;
    wpp: number;
    cx: number;
    cy: number;
  } | null>(null);
  // The scroll wheel zooms only with Ctrl or Cmd held, or once the map has been clicked, so it never traps the page's scroll.
  const active = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    getJson<VoteMapElection>("/api/vote-map/2026", controller.signal)
      .then((e) => {
        setGeography(e);
        setCache((c) => ({ ...c, [GEO_ID]: e }));
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setGeographyFailed(true);
        // A reader who asked for 2026 by link is told; everyone else gets the latest election there is.
        if (!new URLSearchParams(window.location.search).has("election")) setElectionId("2022");
      });
    return () => controller.abort();
  }, []);
  useEffect(() => {
    const restore = () => {
      const state = readMapState(new URLSearchParams(window.location.search));
      setElectionId(state.election);
      setListName(state.list);
      setMode(state.mode);
      setSelected(state.locality);
      setQuery("");
    };
    restore();
    window.addEventListener("popstate", restore);
    return () => window.removeEventListener("popstate", restore);
  }, []);
  function save(
    id: string,
    name: string,
    code: number | null,
    nextMode = mode,
  ) {
    const path = href(mapHref(id, name, code, nextMode));
    if (`${location.pathname}${location.search}` !== path)
      quietPush(path);
    setCopied(false);
  }

  useEffect(() => {
    Promise.all([
      getJson<Topology>("/vote-map/boundaries.topo.json"),
      getJson<Context>("/vote-map/context.json"),
      getJson<Places>("/vote-map/places.json"),
    ])
      .then(([topo, ctx, pl]) => {
        const arcs = decodeArcs(topo);
        const out: Shape[] = topo.objects.merged.geometries.map((g) => {
          const rings = ringsOf(g, arcs);
          return {
            code: g.properties.code,
            d: pathOf(rings),
            box: boxOf(rings),
          };
        });
        const ring = (r: number[][][]) => pathOf(r as [number, number][][]);
        setShapes(out);
        setContext({ wb: ring(ctx.westBank), gaza: ring(ctx.gaza) });
        setPlaces(pl);
        const all = out.map((s) => s.box);
        const [x0, y0] = [
          Math.min(...all.map((b) => b[0])),
          Math.min(...all.map((b) => b[1])),
        ];
        const [x1, y1] = [
          Math.max(...all.map((b) => b[2])),
          Math.max(...all.map((b) => b[3])),
        ];
        const pad = 0.04;
        const h = {
          x: x0 - pad,
          y: y0 - pad,
          w: x1 - x0 + 2 * pad,
          h: y1 - y0 + 2 * pad,
        };
        setHome(h);
        setView(h);
      })
      .catch(() => setError(true));
  }, []);

  useEffect(() => {
    // The government view sets 2026 beside 2022, so it needs both files.
    const want = electionId === GEO_ID ? (mode === "government" ? "2022" : null) : electionId;
    if (!want || cache[want]) return;
    getJson<VoteMapElection>(`/vote-map/${want}.json`)
      .then((e) => setCache((c) => ({ ...c, [want]: e })))
      .catch(() => want === electionId && setError(true));
  }, [electionId, cache, mode]);

  const election = cache[electionId];
  const asked = election
    ? election.lists.findIndex((l) => l.name === listName)
    : 0;
  const listIdx =
    election && asked < 0
      ? Math.max(
          0,
          election.lists.findIndex((l) => l.name === "Likud"),
        )
      : Math.max(0, asked);
  const list = election?.lists[listIdx];
  const markerData = useMemo(
    () =>
      election && places
        ? voteMarkers(election, places)
        : { markers: [], missingCoordinates: 0 },
    [election, places],
  );
  const loaded = !!(shapes && context && places && view && election && list);
  useEffect(() => {
    const el = svg.current;
    if (!loaded || !el) return;
    const measure = () =>
      setMapSize({ w: el.clientWidth || 600, h: el.clientHeight || 700 });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [loaded]);
  const rows = useMemo(
    () => new Map((election?.rows ?? []).map((r) => [r[0], r])),
    [election],
  );
  // A few localities are several shapes; their boxes merge.
  const shapeByCode = useMemo(() => {
    const m = new Map<number, Shape>();
    for (const s of shapes ?? []) {
      const p = m.get(s.code);
      m.set(
        s.code,
        p
          ? {
              ...p,
              box: [
                Math.min(p.box[0], s.box[0]),
                Math.min(p.box[1], s.box[1]),
                Math.max(p.box[2], s.box[2]),
                Math.max(p.box[3], s.box[3]),
              ],
            }
          : s,
      );
    }
    return m;
  }, [shapes]);
  const dots = useMemo(
    () =>
      places && shapes
        ? Object.entries(places)
            .filter(([c, p]) => !shapeByCode.has(+c) && p[1])
            .map(([c, p]) => ({ code: +c, xy: project([p[2], p[1]]) }))
        : [],
    [places, shapes, shapeByCode],
  );

  const shareOf = (code: number) => {
    const r = rows.get(code);
    if (!r || !r[3]) return null;
    return r[4 + listIdx] / r[3];
  };
  const fillOf = (code: number) => {
    if (mode === "government") return "var(--vm-land)";
    if (mode === "mix")
      return rows.get(code)?.[3]
        ? "var(--vm-base)"
        : places?.[code]
          ? "url(#vm-none)"
          : "var(--vm-land)";
    if (mode === "leader" && election) {
      const l = localLeader(voteMix(election, rows.get(code)));
      return l.status === "named"
        ? l.color
        : l.status === "tie"
          ? "url(#vm-tie)"
          : l.status === "unresolved"
            ? "url(#vm-unresolved)"
            : places?.[code]
              ? "url(#vm-none)"
              : "var(--vm-land)";
    }
    const s = shareOf(code);
    if (s !== null) return `var(--vm-${binOf(s)})`;
    return places?.[code] ? "url(#vm-none)" : "var(--vm-land)";
  };

  const toView = (clientX: number, clientY: number) => {
    const m = svg.current?.getScreenCTM();
    if (!m) return null;
    const p = new DOMPoint(clientX, clientY).matrixTransform(m.inverse());
    return [p.x, p.y] as const;
  };
  const clampW = (w: number) =>
    home ? Math.min(home.w, Math.max(home.w / 60, w)) : w;
  const zoom = (k: number, at?: readonly [number, number]) =>
    setView((v) => {
      if (!v || !home) return v;
      const w = clampW(v.w * k);
      const h = (w / v.w) * v.h;
      const [cx, cy] = at ?? [v.x + v.w / 2, v.y + v.h / 2];
      return {
        x: cx - ((cx - v.x) * w) / v.w,
        y: cy - ((cy - v.y) * h) / v.h,
        w,
        h,
      };
    });
  const focus = (code: number, persist = true) => {
    setSelected(code);
    if (places?.[code]) setQuery(places[code][0]);
    if (persist) save(electionId, list?.name ?? listName, code);
    const s = shapeByCode.get(code);
    const p = places?.[code];
    if (!home) return;
    const [cx, cy] = s
      ? [(s.box[0] + s.box[2]) / 2, (s.box[1] + s.box[3]) / 2]
      : p && p[1]
        ? project([p[2], p[1]])
        : [NaN, NaN];
    if (Number.isNaN(cx)) return;
    const w = Math.max(home.w / 14, s ? (s.box[2] - s.box[0]) * 4 : 0);
    const h = (w / home.w) * home.h;
    setView({ x: cx - w / 2, y: cy - h / 2, w, h });
  };

  useEffect(() => {
    if (selected !== null && places && home) {
      if (!places[selected]) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- validate restored locality once source data arrives
        setSelected(null);
        return;
      }
      focus(selected, false);
    }
    // A restored selection is focused after geometry arrives, without rewriting its URL.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected, places, home, shapeByCode]);

  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey && !active.current) return;
      e.preventDefault();
      zoom(
        e.deltaY > 0 ? 1.25 : 0.8,
        toView(e.clientX, e.clientY) ?? undefined,
      );
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  });

  if (error) return <p className="vm-msg">{t.error}</p>;
  if (electionId === GEO_ID && geographyFailed)
    return (
      <div className="vm-msg">
        <p>{g.unavailable}</p>
        <a href={href("/vote-map?election=2022")}>{t.historical}</a>
      </div>
    );
  if (!shapes || !context || !places || !view || !election || !list)
    return <p className="vm-msg">{t.loading}</p>;

  const info = hover ?? selected;
  const infoRow = info !== null ? rows.get(info) : undefined;
  const scale = view.w / (home?.w ?? view.w);
  const unit = Math.max(view.w / mapSize.w, view.h / mapSize.h);
  const maxValid = Math.max(...election.rows.map((r) => r[3]));
  const towns = mode !== "government" ? [] : [...markerData.markers].sort((a, b) => b.valid - a.valid).map((p) => ({ ...p, lead: campLead(campRow(election, rows.get(p.code))) }));
  const markers = visibleVoteMarkers(
    markerData.markers,
    view,
    unit,
    maxValid,
    selected,
  );
  const infoMix = voteMix(election, infoRow);
  const infoLead = campLead(campRow(election, infoRow));
  const campYears = (electionId === GEO_ID ? [cache["2022"], election] : [election]).filter(Boolean);
  const localityMix = voteMix(election, [
    0,
    0,
    0,
    election.national.valid - election.envelopes.valid,
    ...election.lists.map((l, i) => l.votes - election.envelopes.votes[i]),
  ]);
  const envelopeMix = voteMix(election, [
    0,
    0,
    0,
    election.envelopes.valid,
    ...election.envelopes.votes,
  ]);
  const nat = election.national;
  const localValid = nat.valid - election.envelopes.valid;
  const localVotes = list.votes - election.envelopes.votes[listIdx];
  const top = election.rows
    .filter((r) => r[3] >= 1000)
    .map((r) => ({
      code: r[0],
      share: r[4 + listIdx] / r[3],
      votes: r[4 + listIdx],
      valid: r[3],
    }))
    .sort((a, b) => b.share - a.share)
    .slice(0, 25);
  const names = Object.entries(places)
    .filter(([, p]) => p[0])
    .map(([c, p]) => ({ code: +c, name: p[0] }));
  const pick = (v: string) => {
    setQuery(v);
    const hit = names.find(
      (n) => n.name.toLowerCase() === v.trim().toLowerCase(),
    );
    if (hit) focus(hit.code);
  };

  return (
    <div
      className="vm"
      data-usage="vote_map"
      style={
        mode === "single"
          ? {
              ["--vm-hue" as string]: listColor(list.name),
              ["--vm-deep" as string]: `${rampDeep(listColor(list.name))}%`,
            }
          : undefined
      }
    >
      <div className="vm-controls">
        <label>
          <span>{t.view}</span>
          <select
            aria-label={t.view}
            value={mode}
            onChange={(e) => {
              const next = e.target.value as MapMode;
              setMode(next);
              save(electionId, list.name, selected, next);
            }}
          >
            {Object.entries(MODE_LABELS).filter(([key]) => key !== "government" || campElection(electionId)).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>{t.election}</span>
          <select
            aria-label={t.election}
            value={electionId}
            onChange={(e) => {
              const id = e.target.value;
              const next = mode === "government" && !campElection(id) ? "leader" : mode;
              setElectionId(id);
              setMode(next);
              save(id, listName, selected, next);
            }}
          >
            {(geography
              ? [{ id: GEO_ID, label: geography.label, date: geography.date }, ...ELECTIONS]
              : ELECTIONS
            ).map((e) => (
              <option key={e.id} value={e.id}>
                {mapDate(e.date, lang)}
              </option>
            ))}
          </select>
        </label>
        {mode !== "government" && <label>
          <span>{mode === "single" ? t.list : t.secondary}</span>
          <select
            aria-label={mode === "single" ? t.list : t.secondary}
            value={list.name}
            onChange={(e) => {
              setListName(e.target.value);
              save(electionId, e.target.value, selected);
            }}
          >
            {election.lists.map((l) => (
              <option key={l.letters} value={l.name}>
                {l.name} ({pct(l.votes / nat.valid)})
              </option>
            ))}
          </select>
        </label>}
        <label className="vm-find">
          <span>{t.find}</span>
          <input
            list="vm-places"
            value={query}
            placeholder="Haifa"
            lang="en"
            dir="ltr"
            aria-label={t.find}
            onChange={(e) => pick(e.target.value)}
          />
          <datalist id="vm-places">
            {names.map((n) => (
              <option key={n.code} value={n.name} />
            ))}
          </datalist>
        </label>
      </div>

      <p className="vm-fallback" role="status">
        {mode !== "government" && asked < 0 ? m(t.fallback, listName, list.name) : ""}
      </p>
      <p className="vm-share">
        <button
          type="button"
          className="btn"
          onClick={async () => {
            const path = href(mapHref(electionId, list.name, selected, mode));
            try {
              await navigator.clipboard.writeText(
                `https://www.israelvotes.org${path}`,
              );
              setCopied(true);
              countShare("link");
            } catch {
              setCopied(false);
            }
          }}
        >
          {t.copy}
        </button>
        <span role="status">{copied ? t.copied : ""}</span>
      </p>
      <div className="vm-body">
        <div className="vm-mapwrap">
          <svg
            ref={svg}
            className="vm-map"
            style={{ direction: "ltr" }}
            viewBox={`${view.x} ${view.y} ${view.w} ${view.h}`}
            role="group"
            aria-label={`${t.title}: ${MODE_LABELS[mode]}, ${mode === "single" ? list.name + ", " : ""}${mapDate(election.date, lang)}. ${t.choose}`}
            onPointerDown={(e) => {
              moved.current = false;
              if (e.pointerType === "touch") {
                touches.current.set(e.pointerId, {
                  x: e.clientX,
                  y: e.clientY,
                });
                const pts = [...touches.current.values()],
                  m = svg.current?.getScreenCTM(),
                  r = svg.current?.getBoundingClientRect();
                if (pts.length === 2 && m && r) {
                  pinch.current = {
                    view,
                    mid: [(pts[0].x + pts[1].x) / 2, (pts[0].y + pts[1].y) / 2],
                    dist:
                      Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1,
                    wpp: 1 / m.a,
                    cx: r.left + r.width / 2,
                    cy: r.top + r.height / 2,
                  };
                  for (const id of touches.current.keys())
                    svg.current!.setPointerCapture(id);
                }
                return;
              }
              active.current = true;
              drag.current = { x: e.clientX, y: e.clientY, view, moved: false };
            }}
            onPointerMove={(e) => {
              if (e.pointerType === "touch") {
                if (!touches.current.has(e.pointerId)) return;
                touches.current.set(e.pointerId, {
                  x: e.clientX,
                  y: e.clientY,
                });
                const p = pinch.current,
                  pts = [...touches.current.values()];
                if (!p || pts.length < 2) return;
                moved.current = true;
                const mid = [
                    (pts[0].x + pts[1].x) / 2,
                    (pts[0].y + pts[1].y) / 2,
                  ],
                  dist =
                    Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) || 1;
                const w = clampW(p.view.w * (p.dist / dist)),
                  h = (w / p.view.w) * p.view.h,
                  wpp = (p.wpp * w) / p.view.w;
                // The map point under the fingers' first midpoint stays under their midpoint now.
                const at = [
                  p.view.x + p.view.w / 2 + (p.mid[0] - p.cx) * p.wpp,
                  p.view.y + p.view.h / 2 + (p.mid[1] - p.cy) * p.wpp,
                ];
                setView({
                  x: at[0] - (mid[0] - p.cx) * wpp - w / 2,
                  y: at[1] - (mid[1] - p.cy) * wpp - h / 2,
                  w,
                  h,
                });
                return;
              }
              const d = drag.current;
              if (!d || !svg.current) return;
              const dx = e.clientX - d.x;
              const dy = e.clientY - d.y;
              if (!d.moved && Math.hypot(dx, dy) < 4) return;
              if (!d.moved) svg.current.setPointerCapture(e.pointerId);
              d.moved = true;
              const k = d.view.w / svg.current.clientWidth;
              setView({
                ...d.view,
                x: d.view.x - dx * k,
                y: d.view.y - dy * k,
              });
            }}
            onPointerUp={(e) => {
              if (e.pointerType === "touch") {
                touches.current.delete(e.pointerId);
                if (touches.current.size < 2) pinch.current = null;
                return;
              }
              moved.current = !!drag.current?.moved;
              drag.current = null;
            }}
            onPointerCancel={(e) => {
              touches.current.delete(e.pointerId);
              pinch.current = null;
              drag.current = null;
            }}
            onLostPointerCapture={(e) => {
              if (e.pointerType === "touch") {
                touches.current.delete(e.pointerId);
                if (touches.current.size < 2) pinch.current = null;
              } else drag.current = null;
            }}
            onPointerLeave={(e) => {
              setHover(null);
              if (e.pointerType !== "touch") active.current = false;
            }}
          >
            <defs>
              <pattern
                id="vm-none"
                width={0.01 * scale}
                height={0.01 * scale}
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(45)"
              >
                <rect
                  width={0.01 * scale}
                  height={0.01 * scale}
                  fill="var(--sheet)"
                />
                <line
                  x1="0"
                  y1="0"
                  x2="0"
                  y2={0.01 * scale}
                  stroke="var(--line-2)"
                  strokeWidth={0.003 * scale}
                />
              </pattern>
              <pattern
                id="vm-tie"
                width={6 * unit}
                height={6 * unit}
                patternUnits="userSpaceOnUse"
              >
                <rect
                  width={6 * unit}
                  height={6 * unit}
                  style={{ fill: "var(--vm-tie-bg)" }}
                />
                <circle
                  cx={3 * unit}
                  cy={3 * unit}
                  r={unit}
                  style={{ fill: "var(--vm-tie-dot)" }}
                />
              </pattern>
              <pattern
                id="vm-unresolved"
                width={6 * unit}
                height={6 * unit}
                patternUnits="userSpaceOnUse"
                patternTransform="rotate(45)"
              >
                <rect
                  width={6 * unit}
                  height={6 * unit}
                  style={{ fill: "var(--vm-unres-bg)" }}
                />
                <line
                  y2={6 * unit}
                  style={{ stroke: "var(--vm-unres-line)" }}
                  strokeWidth={2 * unit}
                />
              </pattern>
            </defs>
            <path d={context.gaza} className="vm-gaza" />
            <g className="vm-shapes">
              {shapes.map((s, i) => (
                <path
                  key={i}
                  d={s.d}
                  fill={fillOf(s.code)}
                  className={s.code === selected ? "on" : undefined}
                  onPointerEnter={() => places[s.code] && setHover(s.code)}
                  onClick={() =>
                    !moved.current && places[s.code] && focus(s.code)
                  }
                />
              ))}
              {dots.map((p) => (
                <circle
                  key={p.code}
                  cx={p.xy[0]}
                  cy={p.xy[1]}
                  r={0.012 * scale}
                  fill={fillOf(p.code)}
                  className={p.code === selected ? "on dot" : "dot"}
                  onPointerEnter={() => setHover(p.code)}
                  onClick={() => !moved.current && focus(p.code)}
                />
              ))}
            </g>
            <path d={context.wb} className="vm-wb" />
            {mode === "government" && (
              <g className="vm-towns">
                {towns.map((p) => (
                  <circle
                    key={p.code} cx={p.x} cy={p.y} r={townRadius(p.valid, maxValid, unit, scale)}
                    fill={p.lead ? `var(--vm-${p.lead.camp}-${p.lead.step})` : "url(#vm-tie)"} className={p.code === selected ? "on" : undefined}
                    onPointerEnter={() => setHover(p.code)} onClick={() => !moved.current && focus(p.code)}
                  />
                ))}
              </g>
            )}
            {mode === "mix" && (
              <g className="vm-pies">
                {markers.shown.map((p) => {
                  const r = markerRadius(p.valid, maxValid, unit);
                  let start = 0;
                  return (
                    <g
                      key={p.code}
                      transform={`translate(${p.x} ${p.y})`}
                      role="button"
                      tabIndex={0}
                      aria-label={m(t.marker, places[p.code][0], num(p.valid))}
                      onPointerEnter={() => setHover(p.code)}
                      onClick={() => !moved.current && focus(p.code)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          focus(p.code);
                        }
                      }}
                    >
                      <title>
                        {places[p.code][0]}: {num(p.valid)} {t.valid}
                      </title>
                      {p.mix
                        .filter((s) => s.votes > 0)
                        .map((s) => {
                          const a = start;
                          start += s.share;
                          return (
                            <path
                              key={s.name}
                              d={wedgePath(a, start, r)}
                              fill={s.color}
                            />
                          );
                        })}
                      <circle
                        r={r}
                        className={
                          p.code === selected
                            ? "pie-outline selected"
                            : "pie-outline"
                        }
                      />
                    </g>
                  );
                })}
              </g>
            )}
            <g className="vm-labels" fontSize={0.07 * scale}>
              <text
                x={project([35.43, 31.98])[0]}
                y={project([35.43, 31.98])[1]}
              >
                {t.westBank}
              </text>
              <text
                x={project([34.2, 31.42])[0]}
                y={project([34.2, 31.42])[1]}
                textAnchor="end"
              >
                {t.gaza}
              </text>
            </g>
          </svg>
          <div className="vm-zoom">
            <button
              type="button"
              onClick={() => zoom(0.6)}
              aria-label={t.zoomIn}
            >
              +
            </button>
            <button
              type="button"
              onClick={() => zoom(1 / 0.6)}
              aria-label={t.zoomOut}
            >
              −
            </button>
            <button type="button" onClick={() => home && setView(home)}>
              {t.reset}
            </button>
          </div>
          <p className="fig-note vm-hint">{t.hint}</p>
          {mode === "mix" && (
            <p className="vm-marker-count" aria-live="polite">
              {m(
                t.markers,
                markers.shown.length,
                markers.available,
                markerData.missingCoordinates,
              )}
            </p>
          )}
        </div>

        <aside className="vm-side">
          <p className="vm-k">
            {mode === "single" ? list.name : MODE_LABELS[mode]},{" "}
            {mapDate(election.date, lang)}
          </p>
          {mode === "government" && <p className="fig-note vm-shades">{g.under}, {g.between}, {g.over}</p>}
          <ul
            className={`fig-key vm-legend${mode !== "single" ? " vm-category-legend" : ""}`}
            aria-label={mode === "government" ? g.colors : mode === "single" ? t.share : t.colors}
          >
            {mode === "government"
              ? CAMPS.map((c) => (
                  <li key={c}>
                    <span className="vm-steps">{[0, 1, 2].map((i) => <i key={i} style={{ background: `var(--vm-${c}-${i})` }} />)}</span>
                    {g[c]}
                  </li>
                ))
              : mode === "single"
              ? BIN_LABELS.map((l, i) => (
                  <li key={l}>
                    <span style={{ background: `var(--vm-${i})` }} />
                    {l}
                  </li>
                ))
              : election.lists.map((l) => (
                  <li key={l.letters}>
                    <span style={{ background: listColor(l.name) }} />
                    {l.name}
                  </li>
                ))}
            {mode === "government" && (
              <li>
                <span className="vm-sw-tie" />
                {g.tie}
              </li>
            )}
            {mode === "mix" && (
              <li>
                <span style={{ background: OTHER_COLOR }} />
                {t.other}
              </li>
            )}
            {mode === "leader" && (
              <>
                <li>
                  <span className="vm-sw-tie" />
                  {t.tie}
                </li>
                <li>
                  <span className="vm-sw-unknown" />
                  {t.unresolved}
                </li>
              </>
            )}
            <li>
              <span className="vm-sw-none" />
              {t.noResult}
            </li>
            <li>
              <span className="vm-sw-land" />
              {t.land}
            </li>
          </ul>
          {mode === "mix" && (
            <div className="fig-key vm-size-key">
              <svg
                width="110"
                height="60"
                role="img"
                aria-label={m(
                  t.size,
                  num(Math.round(maxValid / 4)),
                  num(maxValid),
                )}
              >
                <circle cx="17" cy="31" r="13" />
                <circle cx="72" cy="31" r="26" />
              </svg>
              <p>{m(t.size, num(Math.round(maxValid / 4)), num(maxValid))}</p>
            </div>
          )}

          <div className="vm-info" aria-live="polite">
            {info !== null && places[info] ? (
              <>
                <p className="vm-place">
                  {places[info][0] || `${t.locality} ${info}`}
                </p>
                {infoRow && infoRow[3] ? (
                  <>
                    <p className="vm-big">
                      {mode === "single"
                        ? pct(infoRow[4 + listIdx] / infoRow[3])
                        : mode === "government"
                          ? infoLead ? m(g.lead, g[infoLead.camp], pct(infoLead.share)) : g.tie
                          : num(infoRow[3])}
                    </p>
                    <p className="vm-sub">
                      {mode === "single"
                        ? m(
                            t.validOf,
                            list.name,
                            num(infoRow[4 + listIdx]),
                            num(infoRow[3]),
                          )
                        : mode === "government"
                          ? `${num(infoRow[3])} ${t.valid}.`
                          : `${t.valid}. ${leaderText(infoMix, lang)}.`}{" "}
                      {t.turnout}:{" "}
                      {infoRow[1]
                        ? pct(infoRow[2] / infoRow[1])
                        : t.notAvailable}
                      .
                    </p>
                    {mode === "government" && (
                      <>
                        <p className="vm-k">{g.here}</p>
                        {campYears.map((e) => <CampBar key={e.id} v={campRow(e, e.rows.find((r) => r[0] === info))} label={e.date.slice(0, 4)} g={g} />)}
                      </>
                    )}
                    <p className="vm-k">{t.townVotes}</p>
                    <ol className="vm-tops">
                      {[...(infoMix ?? [])]
                        .sort((a, b) => b.votes - a.votes)
                        .map((x) => (
                          <li key={x.name}>
                            <span>
                              <i style={{ background: x.color }} />
                              <bdi lang={x.other ? lang : "en"}>
                                {x.other ? t.other : x.name}
                              </bdi>
                            </span>
                            <span>
                              {num(x.votes)}, {pct(x.share)}
                            </span>
                          </li>
                        ))}
                    </ol>
                  </>
                ) : (
                  <p className="vm-sub">{infoRow ? t.noValid : t.missing}</p>
                )}
              </>
            ) : (
              <p className="vm-sub">{t.choose}</p>
            )}
          </div>

          <div className="vm-nat">
            <p className="vm-k">{t.national}</p>
            {mode === "government" ? (
              <>
                {campYears.map((e) => <CampBar key={e.id} v={campVotes(e, e.lists.map((l) => l.votes), e.national.valid)} label={e.date.slice(0, 4)} g={g} />)}
                <p className="vm-sub">{m(t.envelopeNote, pct(election.envelopes.valid / nat.valid))}</p>
              </>
            ) : mode !== "single" ? (
              <>
                <MixBar
                  lang={lang}
                  mix={localityMix}
                  label={`${t.localVotes} (${num(localValid)})`}
                />
                <MixBar
                  lang={lang}
                  mix={envelopeMix}
                  label={`${t.envelopes} (${num(election.envelopes.valid)})`}
                />
                <p className="vm-sub">
                  {m(t.envelopeNote, pct(election.envelopes.valid / nat.valid))}
                </p>
              </>
            ) : (
              <>
                <div className="vm-bar">
                  <span className="vm-bl">
                    {t.localVotes} ({num(localValid)})
                  </span>
                  <span className="vm-bt">
                    <span style={{ width: `${(localVotes / localValid) * 100}%` }} />
                  </span>
                  <span className="vm-bv">{pct(localVotes / localValid)}</span>
                </div>
                <div className="vm-bar">
                  <span className="vm-bl">
                    {t.envelopes} ({num(election.envelopes.valid)})
                  </span>
                  <span className="vm-bt">
                    <span
                      style={{
                        width: `${(election.envelopes.votes[listIdx] / election.envelopes.valid) * 100}%`,
                      }}
                    />
                  </span>
                  <span className="vm-bv">
                    {pct(
                      election.envelopes.votes[listIdx] /
                        election.envelopes.valid,
                    )}
                  </span>
                </div>
                <p className="vm-sub">
                  {m(t.envelopeNote, pct(election.envelopes.valid / nat.valid))}{" "}
                  {m(
                    t.total,
                    list.name,
                    pct(list.votes / nat.valid, 2),
                    list.seats,
                  )}
                </p>
              </>
            )}
          </div>
        </aside>
      </div>

      {electionId === GEO_ID && (
        <details>
          <summary>{t.allRows}</summary>
          <div
            className="vm-tw"
            role="region"
            tabIndex={0}
            aria-label={t.allRows}
          >
            <table>
              <thead>
                <tr>
                  <th>{t.locality}</th>
                  <th>{t.eligible}</th>
                  <th>{t.voted}</th>
                  <th>{t.valid}</th>
                  <th>{list.name}</th>
                </tr>
              </thead>
              <tbody>
                {election.rows.map((r) => (
                  <tr key={r[0]}>
                    <th>{places[r[0]]?.[0] ?? `${t.locality} ${r[0]}`}</th>
                    <td>{num(r[1])}</td>
                    <td>{num(r[2])}</td>
                    <td>{num(r[3])}</td>
                    <td>{num(r[4 + listIdx])}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      )}
      <p className="fig-note vm-mode-note vm-method">
        {mode === "government"
          ? `${g.note} ${g.families}`
          : mode === "single"
          ? t.modeSingle
          : mode === "leader"
            ? t.modeLeader
            : t.modeMix}
      </p>
      {selected !== null && places[selected] && (
        <LocalityHistory
          lang={lang}
          code={selected}
          name={places[selected][0]}
          election={electionId}
          list={list.name}
          mode={mode}
          current={geography ?? undefined}
        />
      )}
      {mode === "government" && campYears.length === 2 && home && <SideMaps then={campYears[0]} now={campYears[1]} places={places} g={g} view={home} westBank={context.wb} land={shapes.map((s) => s.d).join("")} onPick={focus} />}
      {mode === "government" && campYears.length === 2 && home && <ChangeMap then={campYears[0]} now={campYears[1]} places={places} g={g} town={t.locality} view={home} westBank={context.wb} land={shapes.map((s) => s.d).join("")} onPick={focus} />}
      {mode === "government" && campYears.length === 2 && <Moves then={campYears[0]} now={campYears[1]} places={places} g={g} town={t.locality} onPick={focus} />}
      {mode !== "government" && <details className="vm-table">
        <summary>{t.top}</summary>
        <div className="vm-tw" role="region" tabIndex={0} aria-label={t.top}>
          <table>
            <thead>
              <tr>
                <th scope="col">{t.locality}</th>
                <th scope="col">{t.share}</th>
                <th scope="col">{t.votes}</th>
                <th scope="col">{t.valid}</th>
              </tr>
            </thead>
            <tbody>
              {top.map((r) => (
                <tr key={r.code}>
                  <th scope="row">
                    <button type="button" onClick={() => focus(r.code)}>
                      {places[r.code]?.[0] || r.code}
                    </button>
                  </th>
                  <td>{pct(r.share)}</td>
                  <td>{num(r.votes)}</td>
                  <td>{num(r.valid)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>}
      {geographyFailed && <p className="fig-note" role="status">{g.failed}</p>}
      {electionId === GEO_ID && <p className="fig-note">{g.ready}</p>}
      <p className="fig-note">{t.originalNames}</p>
      <p className="fig-src vm-src">
        {t.source}: <a href={election.source.results}>{t.nationalSource}</a>.{" "}
        <a href={election.source.csv}>{t.localSource}</a> (
        {mapDate(election.date, lang)}).
      </p>
    </div>
  );
}
