"use client";
import { useEffect, useState, type ReactNode } from "react";
import { mediumDate } from "@/lib/format";
import type { Lang } from "@/lib/i18n";
import { israelDate } from "@/lib/home-since";
import { fillText } from "@/lib/i18n/page-text-client";

const KEY = "israel-votes-seen", SESSION = "israel-votes-seen-before";
type Seen = { date: string; events: string[] };
/** What this browser had seen before the current visit. Read once a session, so moving between pages does not clear the marks. */
export function lastVisit(events: string[], today: string, local: Pick<Storage, "getItem" | "setItem">, session: Pick<Storage, "getItem" | "setItem">): Seen | null {
  const parse = (s: string | null): Seen | null => { try { const x = JSON.parse(s ?? "null"); return x && typeof x.date === "string" && Array.isArray(x.events) ? x : null; } catch { return null; } };
  const kept = session.getItem(SESSION), before = parse(kept ?? local.getItem(KEY));
  if (kept === null) session.setItem(SESSION, JSON.stringify(before));
  local.setItem(KEY, JSON.stringify({ date: today, events }));
  return before;
}

/**
 * The newest events, three at first. A returning reader also gets any others added since their last visit, each marked.
 * What was seen stays in the browser and is never sent.
 */
export default function SinceLastVisit({ lang, items, first, words }: { lang: Lang; items: { id: string; node: ReactNode }[]; first: number; words: { mark: string; line: string; none: string } }) {
  const [before, setBefore] = useState<Seen | null>(null);
  useEffect(() => {
    // Storage exists only in the browser, so the marks come after the first paint.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    try { setBefore(lastVisit(items.map((i) => i.id), israelDate(new Date()), localStorage, sessionStorage)); } catch { /* storage refused: no marks */ }
  }, [items]);
  const isNew = (id: string) => !!before && !before.events.includes(id), fresh = items.filter((i) => isNew(i.id)).length;
  return (
    <>
      {before && <p className="wc-since" role="status">{fillText(fresh ? words.line : words.none, [mediumDate(before.date, lang), fresh])}</p>}
      <ol>{items.filter((i, k) => k < first || isNew(i.id)).map((i) => <li key={i.id}>{isNew(i.id) && <b className="wc-new">{words.mark}</b>}{i.node}</li>)}</ol>
    </>
  );
}
