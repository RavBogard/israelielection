"use client";
import { useMemo, useState } from "react";
import "./whatif.css";
import SeatGrid from "./SeatGrid";
import { textFrom, type PageDict } from "@/lib/i18n/page-text-client";
import { useLang } from "@/lib/i18n/lang";
import { partyColor } from "@/lib/party-colors";
import { allocate } from "@/lib/results";

export type WhatIfParty = { id: string; name: string; votes: number };
export type WhatIfProps = { parties: WhatIfParty[]; valid: number; threshold: number; agreements: [string, string][]; dict: PageDict };

const MIN = 1, MAX = 6, STEP = 0.25;

/**
 * The certified 2026 votes, counted again under a threshold the reader sets, with or without the surplus-vote
 * agreements. It opens on the real rules, so the first thing shown is the real Knesset.
 */
export default function ThresholdWhatIf({ parties, valid, threshold, agreements, dict }: WhatIfProps) {
  const lang = useLang(), t = textFrom(dict);
  const [line, setLine] = useState(threshold * 100), [paired, setPaired] = useState(true);
  const count = (at: number, pairs: [string, string][]) => allocate(Object.fromEntries(parties.map((p) => [p.id, p.votes])), valid, at, pairs);
  const real = useMemo(() => count(threshold, agreements), [parties, valid, threshold, agreements]); // eslint-disable-line react-hooks/exhaustive-deps
  const now = count(line / 100, paired ? agreements : []);
  const pct = (n: number, digits = 2) => new Intl.NumberFormat(lang === "ar" || lang === "fa" ? "en" : lang, { style: "percent", minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n);
  const lost = 1 - parties.filter((p) => now.passing.includes(p.id)).reduce((n, p) => n + p.votes, 0) / valid;
  const same = line === threshold * 100 && paired;
  return (
    <figure className="whatif" data-usage="threshold" aria-label={t("The 2026 vote under another threshold")}>
      <figcaption><b>{t("Move the threshold and see who gets in.")}</b> {t("The 120 seats are counted again from the certified 2026 votes.")}</figcaption>
      <div className="wi-body">
        <div className="wi-controls">
          <label className="wi-line"><span>{t("Threshold")}</span> <output>{pct(line / 100)}</output>
            <input type="range" min={MIN} max={MAX} step={STEP} value={line} aria-valuetext={pct(line / 100)} onChange={(e) => setLine(Number(e.target.value))} />
          </label>
          <label className="wi-pairs"><input type="checkbox" checked={paired} onChange={(e) => setPaired(e.target.checked)} /> {t("Count surplus-vote agreements")}</label>
          <p className="wi-waste">{t("{0} lists get in. {1} of the valid votes elect no one.", now.passing.length, pct(lost, 1))}</p>
          <p className="wi-reset">{same ? t("These are the real rules and the real result.") : <button type="button" onClick={() => { setLine(threshold * 100); setPaired(true); }}>{t("Back to the real rules")}</button>}</p>
        </div>
        <SeatGrid lang={lang} rtl={lang === "he" || lang === "ar" || lang === "fa"} variant="meter" labelRule title={t("Seats: {0}", parties.filter((p) => now.seats[p.id]).map((p) => `${p.name} ${now.seats[p.id]}`).join(", "))}
          segments={parties.filter((p) => now.seats[p.id]).map((p) => ({ id: p.id, seats: now.seats[p.id], color: partyColor(p.id), label: p.name }))} />
        <ul className="wi-lists">
          {parties.map((p) => {
            const seats = now.seats[p.id] ?? 0, d = seats - (real.seats[p.id] ?? 0);
            return (
              <li key={p.id} className={seats ? undefined : "out"}>
                <span className="sw" style={{ background: partyColor(p.id) }} /><span className="nm">{p.name}</span>
                <span className="sh">{pct(p.votes / valid)}</span>
                <b>{seats}</b><small>{d !== 0 && <bdi dir="ltr">{d > 0 ? `+${d}` : `−${-d}`}</bdi>}</small>
              </li>
            );
          })}
        </ul>
      </div>
      <p className="wi-note">{t("This moves only the arithmetic. Under a different rule, parties might have merged and people might have voted differently.")}</p>
    </figure>
  );
}
