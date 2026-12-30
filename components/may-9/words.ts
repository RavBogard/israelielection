import { game, RESULT_STRINGS, STEPS, UNITS } from "@/lib/may-9";

/** The game's own words; the story's are in data/may-9-game.json. Both are translated in lib/i18n/pages by their English text. */
export const W = {
  decision: "Decision {0} of {1}", yourResult: "Your result", goal: "May 9",
  now: "If the budget vote were held now", start: "Where you start: December's votes", would: "It would pass", wouldNot: "It would fail", stands: "The budget vote as it stands",
  limits: "What the game simplifies", checked: "Seats, agreements and positions checked {0}. News since then is not in the game.",
  chose: "You chose", lawVote: "The vote on the service law", passed: "Passed", failed: "Failed", neverOpen: "Without a service law, the final budget votes never open.",
  seeEnd: "See how it ends", next: "Next decision", back: "Choose again",
  fromLink: "This is the result from the link you opened.", won: "You got to May 9", lost: "Your government fell", theyWon: "This government got to May 9", theyLost: "This government fell",
  carriesOn: "The vote was on {0}. The government carries on.", neverOpened: "The final budget votes never opened.", dissolves: "The Knesset dissolves on {0}. By our count, the election is on {1}.",
  playIt: "Play it yourself", share: "Share your result", again: "Play again", finalVote: "The final vote on the budget",
  cost: "What it cost", sinkers: "Who could still have sunk it", sinkMany: "If any one of these had voted against, the budget would have failed: {0}.", sinkOne: "If this one had voted against, the budget would have failed: {0}.", sinkNone: "No single party or member could have sunk it alone.",
  why: "Why each one voted this way", real: "How the real government could fall", signed: "What the partners signed",
  decisions: "The decisions", soFar: "Your decisions so far", change: "Change", changeOne: "Change: {0}", restarts: "Changing one restarts the game from there.",
  shareWon: "I played Israel's prime minister and got to May 9. {0} Can you?", shareLost: "I played Israel's prime minister and my government fell. {0} Can you do better?", copied: "Copied. Paste it anywhere.", copyFailed: "Copying failed. The link is {0}",
};
/** The words round the game: the page, its link preview, its share card and the links to it. */
export const PAGE_WORDS = {
  builder: "Back to the Coalition Builder", linkTitle: "{0}: a game about Israel's government", linkText: "In my game: {0} Can you do better? Pass a service law and a budget by May 9, on the real Knesset's numbers.",
};
export const CARD_WORDS = { ask: "You are Eisenkot. Can you pass a budget before the Knesset dissolves?", result: "As Eisenkot, in a game. {0} Can you do better?", not: "A game, not a forecast" };

/** Every string the game can show, for the dictionary the server hands it. Source names are added apart: outlets are not translated. */
export const may9Strings = (): string[] => [
  "For", "Against", "Abstain", ...Object.values(W), ...RESULT_STRINGS, game.title, game.standfirst, game.intro,
  ...STEPS.flatMap((s) => [s.when, s.title, s.text, ...s.options.flatMap((o) => [o.label, o.sub, o.result])]), ...UNITS.map((u) => u.name),
  ...[game.deals, game.bases, game.lawNotes, game.costs].flatMap((x) => Object.values(x)), ...Object.values(game.why).map((x) => x.text), ...game.limits,
].filter(Boolean);
