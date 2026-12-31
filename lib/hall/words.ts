/**
 * Every word the hall itself says, in English. lib/i18n/page-text.ts gives the other editions; a changed string needs
 * its six translations in lib/i18n/pages. Counts stand beside a label ("Seats: 8") so that no edition needs plurals.
 */
export const HALL_WORDS = {
  floor: "The Knesset’s 120 seats", time: "Move through time", past: "The past", today: "Today", maybe: "What could happen", hint: "Swipe the hall to move through time",
  pick: "Pick a question", pickNote: "The seats will move to show the answer.", why: "Why?", whyLong: "Why, and sources", close: "Close", details: "Details", about: "About this picture", failed: "The hall did not load.", again: "Try again", send: "Send this", sent: "Link copied",
  for: "For", against: "Against", abstained: "Abstained", present: "Present", none: "No vote recorded", presentOrNone: "Present, or no vote recorded", notCounted: "Not in the count", dissolve: "To dissolve", out: "Sits out",
  signed: "Signed", notSigned: "Not a party to it", unsaid: "Has not said, or no position found", said: "What they said", signedTab: "What they signed",
  asOf: "Today, as of {0}", turn: "Possible turning point {0} of {1} · {2}", noBudget: "If there is no budget · {0}",
  passes: "Passes, {0} to {1}", fails: "Fails, {0} to {1}", needs: "{0} votes, 61 needed",
  minePasses: "Your mix passes, {0} to {1}.", mineFails: "Your mix fails, {0} to {1}. More votes for than against is enough.", mineEnough: "Your mix has {0} votes, enough to dissolve.", mineShort: "Your mix has {0} votes. It takes 61.",
  circled: "Circled: {0}. Hold any party to drag it.", rebels: "Four who broke ranks",
  inGov: "in the government", backing: "+ {0} backing it", from: "+ {0} from {1}", noGov: "No government yet", watch: "votes to watch", election: "Election by our count: {0}",
  noName: "No name in our record", votedFor: "voted for", votedAgainst: "voted against", didAbstain: "abstained", didNot: "present, did not vote", noRecord: "no vote recorded",
  sources: "Sources", record: "The Knesset’s own record of this vote (raw data, Hebrew)", clauses: "What the agreement says", soFar: "So far", words: "In each party’s words", via: "Taken from B’Yachad, the joint list it ran on", everySeat: "Every seat stands where its party stood. We have not asked members one by one.",
  how: "How each party voted", broke: "Circled: they left their party’s line", notWhy: "The record says how each member voted, not why. “No vote recorded” is not an abstention.", parties: "Seats here belong to parties, not named members.",
  points: "The turning points", answers: "The two answers", rule: "The rule", starts: "Where this starts", fromVote: "With how the parties voted on December 10.", fromBloc: "With Netanyahu’s bloc, Bennett and the four who broke ranks all voting to dissolve. That is an assumption.", noOdds: "This is arithmetic, not a forecast. We give no odds.",
  shown: "In the votes shown here", all: "Show all of {0}", member: "Full record", in2021: "In June 2021",
  seats: "Seats: {0}", votes: "Votes: {0}", led: "Led by {0}.", wanted: "What it said it wanted", move: "Choose a side here, or hold and drag on the floor.", firstDay: "These four voted against the government on its first day.",
  coalition: "In the government.", support: "Supports the government from outside.", neither: "Neither in the government nor in Netanyahu’s bloc.", opposition: "In the opposition.", outside: "Outside the government.",
  askSaid: "What did they say, and what did they sign?", askMaybe: "What could happen?", askVotes: "Bills and votes, seat by seat", askTotals: "Bills where we have only the totals", askPast: "Moments worth the trip back",
  askReturn: "What if Ra’am sits out but the four who broke ranks come back?",
} as const;
export type HallWords = Record<keyof typeof HALL_WORDS, string>;

/** "About this picture", as headed paragraphs. */
export const HALL_ABOUT: readonly (readonly [string, string])[] = [
  ["Member by member", "In the recorded votes since December 10, 2026, and in the vote of June 13, 2021, each figure is a named Knesset member, from the Knesset’s own published record. We matched the 2021 members to their parties by hand, then checked the party totals."],
  ["By party only", "In the governments from 1992 to 2026 the figures stand for seats, not people. Party sizes are election results or later splits, and the totals at each swearing-in match the Israel Democracy Institute’s table. A few later totals are our own sums, and say so. On what parties want, every seat stands where its party stood. Members may differ."],
  ["Left blank", "We could not confirm Sharon’s 2001 coalition party by party, so those seats have no names. For votes before December 10, 2026, we have only the totals."],
  ["Not facts", "Nothing after today has happened. The dates ahead start from how parties voted on December 10 and do arithmetic. They are not forecasts, and there are no odds."],
  ["Drawn by us", "Members do not really sit in these places. Party positions and coalition clauses come from the pages of this site, which read the Hebrew agreements through automated translation."],
];
