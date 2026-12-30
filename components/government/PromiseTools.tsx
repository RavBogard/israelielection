"use client";
import { useState, type ReactNode } from "react";
import { countShare } from "@/lib/usage";

/** Shows every dated promise, or only those due soon. The list itself is rendered on the server and marked with data-soon. */
export function PromiseFilter({ all, soon, children }: { all: string; soon: string; children: ReactNode }) {
  const [only, setOnly] = useState(false);
  return (
    <div className="agr-filter" data-only={only ? "soon" : undefined}>
      <div className="agr-filter-bar">
        <button type="button" aria-pressed={!only} onClick={() => setOnly(false)}>{all}</button>
        <button type="button" aria-pressed={only} onClick={() => setOnly(true)}>{soon}</button>
      </div>
      {children}
    </div>
  );
}

/** Copies the address of one promise. If the browser refuses, the link still opens the promise, and its address can be copied from the bar. */
export function PromiseLink({ id, label, copied, about }: { id: string; label: string; copied: string; about: string }) {
  const [done, setDone] = useState(false);
  return (
    <a href={`#${id}`} className="agr-link" aria-label={`${done ? copied : label}: ${about}`} onClick={async () => {
      try { await navigator.clipboard.writeText(`${window.location.origin}${window.location.pathname}#${id}`); setDone(true); countShare("link"); } catch { setDone(false); }
    }}>{done ? copied : label}</a>
  );
}
