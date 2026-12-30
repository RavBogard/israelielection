import { listName } from "@/components/results/names";
import { parties } from "@/lib/data";
import { governmentInOffice } from "@/lib/government-in-office";
import type { Lang } from "@/lib/i18n";
import { FACTION_NAMES } from "@/lib/i18n/standing-home";

const partyNames = new Map(parties.map((p) => [p.id, p.name]));
/** A faction's name in an edition: its own translation, else the list's (the overlays key a list by its name in the party data). */
export function factionName(id: string, lang: Lang): string {
  const name = governmentInOffice.factions.find((f) => f.id === id)?.name ?? partyNames.get(id) ?? id;
  return FACTION_NAMES[id]?.[lang] ?? listName({ id, name: lang === "en" ? name : partyNames.get(id) ?? name }, lang).text;
}
