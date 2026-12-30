import { outcomeLabel, pledgeOutcomes, sittingGroups } from "@/lib/sitting-house";
import { NOW_WORDS } from "./now-words";

/** Every string the builder adds for today's Knesset, for the dictionary the server hands it. Source names are listed apart: outlets are not translated. */
export const nowStrings = (): string[] => [
  ...Object.values(NOW_WORDS).flatMap((w) => (typeof w === "object" && !Array.isArray(w) ? Object.values(w) : w)), "Changed. Today: {0}", "What became of the pledges", ...sittingGroups.map((g) => g.label),
  ...Object.values(pledgeOutcomes).flatMap((o) => [outcomeLabel(o), o.who, o.pledge, o.text]),
];
