"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { editionPath, type Lang } from "@/lib/i18n";
import { comma, textFrom, type PageDict, type PageText } from "@/lib/i18n/page-text-client";
import { TOWN_GROUP_TITLES } from "@/lib/town-group-titles";
import type { TownGroup, VoterBloc, VoterTownsResponse } from "@/lib/voters";

const BLOCS: [VoterBloc, string][] = [["net", "Netanyahu bloc"], ["opp", "Anti-Netanyahu bloc"], ["arab", "Arab-led lists"]];
const pct = (n: number) => `${Math.round(n * 100)}%`;

const Bar = ({ year, g, i, t, lang }: { year: number; g: TownGroup; i: 0 | 1; t: PageText; lang: Lang }) => (
  <div className="vt-bar-row">
    <span className="vt-year">{year}</span>
    <div className="vt-bar" role="img" aria-label={`${year}: ${BLOCS.map(([id, name]) => `${t(name)} ${pct(g.blocs[i][id])}`).join(comma(lang))}`}>
      {BLOCS.map(([id]) => {
        const v = g.blocs[i][id];
        return v > 0 && <i key={id} className={`vt-${id}`} style={{ width: `${v * 100}%` }}>{v >= 0.12 && pct(v)}</i>;
      })}
    </div>
    <span className="vt-turnout">{pct(g.turnout[i])}</span>
  </div>
);

export default function TownGroups({ names, dict, lang }: { names: Record<string, string>; dict: PageDict; lang: Lang }) {
  const t = textFrom(dict);
  const [data, setData] = useState<VoterTownsResponse | null>(null);
  useEffect(() => {
    const c = new AbortController();
    fetch("/api/voter-towns", { signal: c.signal })
      .then((r) => r.json() as Promise<VoterTownsResponse>)
      .then(setData)
      .catch(() => { if (!c.signal.aborted) setData({ state: "unavailable" }); });
    return () => c.abort();
  }, []);
  if (!data) return <p role="status" className="fig-note">{t("Loading the town results.")}</p>;
  if (data.state === "unavailable")
    return <p role="status" className="fig-note">{t("The town results are not available right now.")} <Link href={editionPath("/communities", lang)!}>{t("The community pages show how their towns voted from 2019 to 2022.")}</Link></p>;
  return (
    <div className="vt-groups">
      {Object.keys(TOWN_GROUP_TITLES).map((slug) => data.groups.find((g) => g.slug === slug)).filter((g): g is TownGroup => !!g).map((g) => (
        <section key={g.slug} className="vt-group">
          <h3 className="sec-h3"><Link href={editionPath(`/communities/${g.slug}`, lang)!}>{t(TOWN_GROUP_TITLES[g.slug])}</Link></h3>
          <div className="vt-bar-head" aria-hidden="true"><span>{t("Share of the vote")}</span><span>{t("Turnout")}</span></div>
          <Bar year={2022} g={g} i={0} t={t} lang={lang} />
          <Bar year={2026} g={g} i={1} t={t} lang={lang} />
          <p className="fig-note">{t("Largest lists: {0}.", g.top.map((l) => `${names[l.id] ?? l.id} ${pct(l.share)}`).join(comma(lang)))}</p>
          <details className="vt-towns"><summary>{t("{0} towns counted", g.towns.length)}</summary><p>{g.towns.map((x) => t(x)).join(comma(lang))}</p></details>
        </section>
      ))}
    </div>
  );
}
