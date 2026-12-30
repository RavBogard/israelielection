import { COMMUNITY_TOWNS } from "@/lib/communities-2026";
import { TOWN_GROUP_TITLES } from "@/lib/town-group-titles";

/** Every string TownGroups can show, for the dictionary the server hands it. */
export const townGroupStrings = (): string[] => [
  ...Object.values(TOWN_GROUP_TITLES), ...Object.values(COMMUNITY_TOWNS).flatMap((g) => g.towns.map((t) => t.name)),
  "Netanyahu bloc", "Anti-Netanyahu bloc", "Arab-led lists", "Loading the town results.", "The town results are not available right now.",
  "The community pages show how their towns voted from 2019 to 2022.", "Share of the vote", "Turnout", "Largest lists: {0}.", "{0} towns counted",
];
