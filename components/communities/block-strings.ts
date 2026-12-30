import { COMMUNITY_TOWNS } from "@/lib/communities-2026";
import { TOWN_GROUP_TITLES } from "@/lib/town-group-titles";
import { CURRENT_LIST_NAMES } from "@/lib/votemap-visual";
import { NO_ROLE, ROLE, SIDE, SIDES_NOTE } from "./side-words";

const TOWNS_STATE = ["Loading the town results.", "The town results are not available right now."];
/** Every string the client blocks of a community page can show, for the dictionary the server hands them. */
export const communityStrings = (slug: string): string[] => [
  ...Object.values(SIDE), "Parties outside the Knesset", ...TOWNS_STATE, "Largest lists in 2026:", ...Object.values(ROLE), NO_ROLE, SIDES_NOTE,
  ...Object.values(CURRENT_LIST_NAMES), ...(COMMUNITY_TOWNS[slug]?.towns.map((x) => x.name) ?? []),
];
/** The same for the partner rows on the Communities index. */
export const partnerTownStrings = (): string[] => [...Object.values(TOWN_GROUP_TITLES), "All voters", "{0}: share of the 2026 vote", ...TOWNS_STATE];
