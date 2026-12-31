import { governmentInOffice as g } from "./government-in-office";
import { currentElection } from "./political-record/elections";
import { bigVotes, resultOf } from "./vote-day";

/**
 * What the Coalition Builder asks first. Until the 2027 budget passes or its last day goes by, the question about the
 * Knesset is whether this government survives, not whether someone reaches 61. After that the page asks its usual
 * question again, with nothing to change by hand.
 */
export const LEAD_META = {
  title: "Israel Coalition Builder: can this government survive?",
  description: "Israel's government needs a 2027 budget by May 9, 2027, or the Knesset dissolves. Move the parties and see which side has more of the 120 votes.",
};
/** The budget's last day while it is still ahead, and nothing once it has passed or the day has gone. */
export function budgetAhead(today: string): string | undefined {
  const due = g.dates.find((d) => d.id === "budget"), vote = bigVotes.find((c) => c.id === "budget");
  if (!due || due.status !== "ahead" || today > due.date || g.electionId !== currentElection().id || (vote && resultOf(vote)?.passed)) return undefined;
  return due.date;
}
