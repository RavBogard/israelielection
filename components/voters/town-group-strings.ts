import { COMMUNITY_TOWNS } from "@/lib/communities-2026";

export const TOWN_GROUP_TITLES: Record<string, string> = {
  haredim: "Haredi cities",
  "palestinian-citizens": "Arab cities",
  druze: "Druze villages",
  "russian-speakers": "Cities with many Russian speakers",
  masorti: "Development towns",
  "religious-zionists": "Religious Zionist towns",
  settlers: "The largest West Bank settlements",
  secular: "Mostly secular cities",
};
/** Every string TownGroups can show, for the dictionary the server hands it. */
export const townGroupStrings = (): string[] => [
  ...Object.values(TOWN_GROUP_TITLES), ...Object.values(COMMUNITY_TOWNS).flatMap((g) => g.towns.map((t) => t.name)),
  "Netanyahu bloc", "Anti-Netanyahu bloc", "Arab-led lists", "Loading the town results.", "The town results are not available right now.",
  "The community pages show how their towns voted from 2019 to 2022.", "Share of the vote", "Turnout", "Largest lists: {0}.", "{0} towns counted",
];
