"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { SubscriptionText } from "@/lib/i18n/subscriptions";

export type ConfirmWords = Pick<SubscriptionText, "confirmText" | "confirm" | "confirmed" | "badLink" | "again" | "busy" | "failed" | "limited">;
type State = "ready" | "busy" | "confirmed" | "badLink" | "failed" | "limited";

/** Joining takes a press of the button, because mail scanners open links by themselves. The token stays out of the address bar and the server's logs. */
export default function ConfirmForm({ t, signup }: { t: ConfirmWords; signup: string }) {
  const token = useRef<string | null>(null), [state, setState] = useState<State>("ready");
  useEffect(() => {
    if (token.current !== null) return;
    token.current = window.location.hash.slice(1);
    window.history.replaceState(window.history.state, "", window.location.pathname);
  }, []);
  async function confirm() {
    if (!token.current) return setState("badLink");
    setState("busy");
    try {
      const res = await fetch("/api/weekly/confirm", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token: token.current }) });
      const got = ((await res.json()) as { state?: string }).state;
      setState(got === "confirmed" || got === "limited" ? got : got === "invalid" ? "badLink" : "failed");
    } catch {
      setState("failed");
    }
  }
  const open = state === "ready" || state === "busy" || state === "failed";
  return (
    <>
      {open && <p>{t.confirmText}</p>}
      {open && <button className="btn" type="button" onClick={confirm} disabled={state === "busy"}>{state === "busy" ? t.busy : t.confirm}</button>}
      <p className="wk-said" role="status">{state === "ready" || state === "busy" ? "" : t[state]}</p>
      {state === "badLink" && <p><Link href={signup}>{t.again}</Link></p>}
    </>
  );
}
