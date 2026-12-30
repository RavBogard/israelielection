import { endings, voteUnits } from "@/lib/government-endings";

/** Every string VoteTest can show, for the dictionary the server hands it. */
export const voteTestStrings = (): string[] => [
  "For", "Abstain", "Against", "Passes", "Fails, 1 vote short", "Fails, {0} votes short", "For {0}, against {1}, abstaining {2}",
  "Try the votes", "Which vote", "{0}, of 120.", "{0} needed.", "What it takes:", "Load an example", "Your own line-up.", "If it passes:", "If it fails:",
  "Set how each faction votes", "They voted no on December 10 and are taken out of their factions' numbers here.",
  "Arithmetic on today's factions, not a forecast. Except for December's vote, no faction has said it will vote as these examples show.",
  ...voteUnits().map((u) => u.name), ...endings.dissenters.map((d) => d.name),
  ...endings.tests.flatMap((t) => [t.label, t.ask, t.pass, t.fail]), ...endings.scenarios.flatMap((s) => [s.title, s.text]),
];
