import Link from "next/link";
import Fold from "@/components/Fold";
import VoteMap from "@/components/VoteMap";
import GoOn from "@/components/GoOn";
import PageHead from "@/components/PageHead";
import CommunityList from "@/components/communities/CommunityList";
import PartnerVoters from "@/components/communities/PartnerVoters";
import Voters from "@/components/voters/Voters";
import VoteMapGuide from "./VoteMapGuide";
import VoteMapGuideHe from "./VoteMapGuideHe";
import { governmentMapText } from "@/lib/i18n/vote-map-government";
import { pageText } from "@/lib/i18n/page-text";
import { referenceText } from "@/lib/i18n/reference";
import type { Lang } from "@/lib/i18n";
import "@/components/article/article.css";

/** How Israel voted: the map, the 2026 vote against 2022, the communities, and whom each partner in government answers to. */
export default function VoteMapPage({ lang = "en" }: { lang?: Lang }) {
  const t = pageText(lang), reference = referenceText(lang);
  return (
    <div className="wrap article-page vote-map-page">
      <PageHead title={t("How Israel voted")} standfirst={governmentMapText(lang).intro} />
      <VoteMap />
      <Voters lang={lang} />
      <CommunityList lang={lang} />
      <Fold id="partners" title={t("Who each partner answers to")} note={t("The five coalition parties and Ra'am: the kinds of towns where each is strongest, what it told voters, and what the agreements gave it.")}>
        <PartnerVoters lang={lang} />
      </Fold>
      {lang === "en" ? (
        <Fold id="reading-the-map" title="Reading the map"><VoteMapGuide /></Fold>
      ) : lang === "he" ? (
        <Fold id="reading-the-map" title="איך קוראים את המפה"><VoteMapGuideHe /></Fold>
      ) : (
        <aside className="article vm-text">
          <h2>{reference.pending}</h2>
          <p>{reference.pendingNote}</p>
          <Link href="/vote-map?original=en">{reference.original}</Link>
        </aside>
      )}
      <GoOn lang={lang} />
    </div>
  );
}
