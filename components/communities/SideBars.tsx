"use client";
import { CAMPS } from "@/lib/camps";
import { locale, type Lang } from "@/lib/i18n";
import { textFrom, type PageDict } from "@/lib/i18n/page-text-client";
import type { TownGroup } from "@/lib/voters";
import { SIDE } from "./side-words";
import { useTowns } from "./useTowns";
import "./government-voters.css";

/** The words of this folder's client blocks (block-strings.ts), handed over by the server. */
export type Words = { dict?: PageDict; lang?: Lang };
export const percent = (n: number, lang: Lang, digits = 0) => (lang === "en" ? `${(n * 100).toFixed(digits)}%` : n.toLocaleString(locale(lang), { style: "percent", minimumFractionDigits: digits, maximumFractionDigits: digits }));

export function SideKey({ dict = {} }: Words) {
  const t = textFrom(dict);
  return <ul className="fig-key gv-key">{CAMPS.map((c) => <li key={c}><i className={`gv-sw gv-${c}`} />{t(SIDE[c])}</li>)}<li><i className="gv-sw gv-none" />{t("Parties outside the Knesset")}</li></ul>;
}

/** How one group of towns voted, 2022 over 2026, by side of the government in office. */
export function Bars({ g, dict = {}, lang = "en" }: { g: TownGroup } & Words) {
  const t = textFrom(dict), pct = (n: number) => percent(n, lang);
  return (
    <div className="gv-bars">
      {([2022, 2026] as const).map((year, i) => {
        const v = g.camps[i];
        return (
          <div key={year} className="gv-row">
            <span>{year}</span>
            <div className="gv-bar" role="img" aria-label={`${year}: ${CAMPS.filter((c) => v[c] > 0).map((c) => `${t(SIDE[c])} ${pct(v[c])}`).join(", ")}`}>
              {CAMPS.map((c) => v[c] > 0 && <i key={c} className={`gv-${c}`} style={{ width: `${v[c] * 100}%` }}>{v[c] >= 0.1 && pct(v[c])}</i>)}
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** The bars for one community on the Communities index. */
export default function SideBars({ slug, dict = {}, lang = "en" }: { slug: string } & Words) {
  const t = textFrom(dict);
  const data = useTowns();
  const g = data?.state === "ready" ? data.groups.find((x) => x.slug === slug) : undefined;
  if (g) return <Bars g={g} dict={dict} lang={lang} />;
  return <p className="fig-note" role="status">{t(data ? "The town results are not available right now." : "Loading the town results.")}</p>;
}
