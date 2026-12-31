import type { Side } from "@/lib/seat-sides";

export const CALL_SAY: Record<Side, string> = { for: "For", against: "Against", out: "Sits out" };
/** Everything components/call/CallVote.tsx can say, so the Hebrew page can hand it a dictionary. */
export const CALL_WORDS = {
  score: "{0}, {1} to {2}",
  sent: "Someone sent you their call. Make yours, and then you’ll see theirs.",
  yours: "Your call", theirs: "Theirs", differ: "You differ on {0}.", same: "You placed every party the same way.",
  send: "Send your call", change: "Change it",
  message: "I called it: {0} Make your call, then see mine.", copied: "Link copied. Your friend sees your call only after making one.",
  passed: "The last day has passed. The result will be here once we have confirmed it.", kept: "Your call is kept on this device. Come back after {0} to see how close you were.",
  happened: "What happened", record: "The Knesset’s own record of this vote (raw data, Hebrew)", received: "The call you were sent",
  noVoteRight: "Right: there was no vote in time.", noVote: "There was no vote in time.", wasVote: "There was a vote.",
  right: "Right on the result, with {0} of 120 seats on the right side.", wrong: "Wrong on the result, with {0} of 120 seats on the right side.",
  over: "The last day to call this vote has passed. The result will be here once we have confirmed it.",
  start: "Move any party you think will vote differently. They start where they stood on December 10, in the vote that put this government in office. That is a starting point, not a prediction.",
  vote: "The vote", soFar: "Your call so far", untouched: "As on December 10. Move a party to make it yours.", score2: "{0} to {1}", lock: "Make this my call",
} as const;
export const callStrings = (): string[] => [...Object.values(CALL_SAY), ...Object.values(CALL_WORDS)];
