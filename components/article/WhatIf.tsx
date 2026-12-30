import ThresholdWhatIf from "@/components/ThresholdWhatIf";
import { parties } from "@/lib/data";
import { finalResult } from "@/lib/final-result";
import type { Lang } from "@/lib/i18n";
import { partyText } from "@/lib/i18n/overlays";
import { pageDict } from "@/lib/i18n/page-text";
import { resultsConfig } from "@/lib/results-live";

/** What the recount tool says, for its dictionary in each edition. */
export const WHAT_IF_WORDS = [
  "The 2026 vote under another threshold", "Move the threshold and see who gets in.", "The 120 seats are counted again from the certified 2026 votes.",
  "Threshold", "Count surplus-vote agreements", "{0} lists get in. {1} of the valid votes elect no one.", "These are the real rules and the real result.", "Back to the real rules",
  "Seats: {0}", "This moves only the arithmetic. Under a different rule, parties might have merged and people might have voted differently.",
];
/** The signed agreements between two lists, as id pairs. */
export const signedPairs = resultsConfig.agreements.filter((a) => a.status === "signed" && a.parties.length === 2).map((a) => [a.parties[0], a.parties[1]] as [string, string]);
/** The lists that could enter at the lowest threshold on offer (1%). */
export const whatIfLists = finalResult.lists.filter((l) => l.votes / finalResult.valid >= 0.01);

/** The recount tool that opens the seats guide, fed with the certified 2026 votes. */
export default function WhatIf({ lang = "en" }: { lang?: Lang }) {
  const name = (id: string) => partyText(parties.find((p) => p.id === id)!, "name", lang).text;
  return <ThresholdWhatIf parties={whatIfLists.map((l) => ({ id: l.id, name: name(l.id), votes: l.votes }))} valid={finalResult.valid} threshold={resultsConfig.threshold} agreements={signedPairs} dict={pageDict(lang, WHAT_IF_WORDS)} />;
}
