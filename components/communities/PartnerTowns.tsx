"use client";
import Link from "next/link";
import { TOWN_GROUP_TITLES } from "@/lib/town-group-titles";
import { editionPath } from "@/lib/i18n";
import { textFrom } from "@/lib/i18n/page-text-client";
import { percent, type Words } from "./SideBars";
import { useTowns } from "./useTowns";

/** One list's three strongest town groups in 2026, against its national share. */
export default function PartnerTowns({ id, name, national, dict = {}, lang = "en" }: { id: string; name: string; national: number } & Words) {
  const t = textFrom(dict), pct = (n: number) => percent(n, lang, 1);
  const data = useTowns();
  const top = data?.state === "ready" ? data.groups.map((g) => ({ slug: g.slug, share: g.lists[id] ?? 0 })).sort((a, b) => b.share - a.share).slice(0, 3) : [];
  const rows = [...top.map((x) => ({ key: x.slug, label: <Link href={editionPath(`/communities/${x.slug}`, lang)!}>{t(TOWN_GROUP_TITLES[x.slug])}</Link>, share: x.share })), { key: "national", label: <>{t("All voters")}</>, share: national }];
  return (
    <div className="gv-towns">
      <p className="gv-cap">{t("{0}: share of the 2026 vote", name)}</p>
      <ul>
        {rows.map((r) => (
          <li key={r.key} className={r.key === "national" ? "nat" : undefined}>
            <span>{r.label}</span>
            <span className="gv-track" aria-hidden="true"><i style={{ width: `${r.share * 100}%` }} /></span>
            <b>{pct(r.share)}</b>
          </li>
        ))}
      </ul>
      {!top.length && <p className="fig-note" role="status">{t(data ? "The town results are not available right now." : "Loading the town results.")}</p>}
    </div>
  );
}
