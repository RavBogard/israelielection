"use client";
import { useSyncExternalStore } from "react";
import { todayInIsrael } from "@/lib/gov-days";

const subscribe = () => () => {};
/** The reader's current day in Israel, starting from the day the page was rendered so a cached page never counts from an old date. */
export function useToday(rendered: string): string {
  return useSyncExternalStore(subscribe, () => { const now = todayInIsrael(); return now > rendered ? now : rendered; }, () => rendered);
}
