import type { Metadata } from "next";
import { finalResult } from "./final-result";
import { KNESSET } from "./coalition";
import { partyNow } from "./party-now";
import type { Party } from "./types";

/** The names a searcher may use instead of the one in our menus. A party not listed goes by its menu name. */
const SEARCH_NAMES: Readonly<Record<string, string>> = {
  utj: "United Torah Judaism (UTJ)", otzma: "Otzma Yehudit (Jewish Power)", raam: "Ra'am (United Arab List)",
};
const WHERE = { coalition: "is in Israel's governing coalition", support: "supports Israel's government from outside the coalition", abstained: "is outside both Israel's coalition and Netanyahu's bloc", opposition: "is in Israel's opposition" } as const;
const SAYS = "Where it stands, who votes for it and what became of its promises.";

/** What a search result says for a party: its place in the Knesset now, from the checked record. English only. */
export function partySearch(p: Party): Pick<Metadata, "title" | "description"> {
  const name = SEARCH_NAMES[p.id] ?? p.name, now = partyNow(p.id), leader = p.leader.split(" (")[0];
  const won = finalResult.lists.find((l) => l.id === p.id)?.seats ?? 0;
  const title = `${name}: Israeli party, its ${won ? "seats" : "leader"} and positions`;
  if (now && !now.factions.length) return { title, description: `${now.now} Where it stood on the issues in the 2026 campaign.` };
  if (!now) return { title, description: won ? `${name} won ${won} of ${KNESSET} Knesset seats in 2026. ${SAYS}` : `${name}, led by ${leader}, won no seats in Israel's 2026 election. Where it stands, and who voted for it.` };
  const roles = new Set(now.factions.map((f) => f.role));
  if (now.factions.length > 1) return { title, description: `${name} won ${won} seats in Israel's 2026 election and has since split into ${now.factions.map((f) => f.name).join(" and ")}${roles.size > 1 ? ", on opposite sides of the government" : ""}. ${SAYS}` };
  const f = now.factions[0];
  return { title, description: `${name}, led by ${f.leader}, ${WHERE[f.role]} with ${f.seats} of ${KNESSET} Knesset seats. ${SAYS}` };
}

/** Parties whose first "who they are" line says when and how the party began, which the profile shows at the top once a government is in office. */
export const ORIGIN_FIRST: ReadonlySet<string> = new Set(["likud", "yashar", "dem", "yb", "utj", "shas", "otzma", "jl", "raam"]);
