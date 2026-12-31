import { LANGS, type Lang } from "./i18n";
import { partyText } from "./i18n/overlays";
import parties from "../data/parties.json";
export function historyPartyLabels(lang: Lang) {
  return Object.fromEntries(
    parties.parties.map((p) => [
      p.id,
      {
        name: partyText(p, "name", lang).text,
        aliases: [
          ...new Set(
            LANGS.flatMap((l) => [
              partyText(p, "name", l).text,
              partyText(p, "short", l).text,
            ]),
          ),
        ],
      },
    ]),
  );
}
