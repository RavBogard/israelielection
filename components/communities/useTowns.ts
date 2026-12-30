"use client";
import { useEffect, useState } from "react";
import type { VoterTownsResponse } from "@/lib/voters";

let pending: Promise<VoterTownsResponse> | null = null;
/** The town groups, fetched once for every block on the page. Null while loading; a failure is not remembered. */
export function useTowns(): VoterTownsResponse | null {
  const [data, setData] = useState<VoterTownsResponse | null>(null);
  useEffect(() => {
    let on = true;
    pending ??= fetch("/api/voter-towns").then((r) => r.json() as Promise<VoterTownsResponse>).catch(() => ({ state: "unavailable" as const }));
    pending.then((d) => {
      if (d.state === "unavailable") pending = null;
      if (on) setData(d);
    });
    return () => { on = false; };
  }, []);
  return data;
}
