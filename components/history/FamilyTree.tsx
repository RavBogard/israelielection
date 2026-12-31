import source from "@/data/party-history.json";
import { historyPartyLabels } from "@/lib/history-pages";
import type { Lang } from "@/lib/i18n";
import { historyText } from "@/lib/i18n/history";
import type { PartyHistory } from "@/lib/party-history";
import { withSince } from "@/lib/party-history-since";
import { translatedTool } from "@/lib/reference/catalog";
import PartyLanes from "./PartyLanes";
import "../PartyHistory.css";

/** The party family tree on the parties page: the drawing alone. Each line opens that party's page. */
export default function FamilyTree({ lang }: { lang: Lang }) {
  const t = historyText(lang), edition = translatedTool("tools:party-history", lang, source);
  return (
    <section id="family-tree" aria-labelledby="family-tree-h">
      <h2 id="family-tree-h" className="sec-h">{t.historyTitle}</h2>
      <PartyLanes lang={lang} data={withSince(edition.data.histories as PartyHistory[], edition.contentLang as Lang)} labels={historyPartyLabels(lang)} />
    </section>
  );
}
