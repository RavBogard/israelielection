"use client";
import { useId, useState, type FormEvent } from "react";
import type { Lang } from "@/lib/i18n";
import type { SubscriptionText } from "@/lib/i18n/subscriptions";
import { countSignup } from "@/lib/usage";

export type SignupWords = Pick<SubscriptionText, "email" | "submit" | "busy" | "sent" | "failed" | "invalid" | "limited">;
type State = "idle" | "busy" | "sent" | "failed" | "invalid" | "limited";

/** One address box. The list is joined only from the link in the email this asks for. */
export default function SignupForm({ lang, t }: { lang: Lang; t: SignupWords }) {
  const [state, setState] = useState<State>("idle"), id = useId();
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (state === "busy") return;
    const data = new FormData(e.currentTarget);
    setState("busy");
    try {
      const res = await fetch("/api/weekly/subscribe", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: data.get("email"), website: data.get("website"), lang }) });
      const got = ((await res.json()) as { state?: string }).state;
      setState(got === "sent" || got === "invalid" || got === "limited" ? got : "failed");
      if (got === "sent") countSignup();
    } catch {
      setState("failed");
    }
  }
  if (state === "sent") return <p className="wk-said" role="status">{t.sent}</p>;
  return (
    <form className="wk-form" onSubmit={submit} noValidate>
      <label htmlFor={id}>{t.email}</label>
      <div>
        <input id={id} name="email" type="email" autoComplete="email" inputMode="email" dir="ltr" required maxLength={254} aria-invalid={state === "invalid" || undefined} aria-describedby={`${id}-said`} />
        <button className="btn" type="submit" disabled={state === "busy"}>{state === "busy" ? t.busy : t.submit}</button>
      </div>
      <input className="wk-hp" name="website" type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <p id={`${id}-said`} className="wk-said" role="status">{state === "idle" || state === "busy" ? "" : t[state]}</p>
    </form>
  );
}
