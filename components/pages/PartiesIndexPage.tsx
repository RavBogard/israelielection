import Link from "next/link";
import Fold from "@/components/Fold";
import FamilyTree from "@/components/history/FamilyTree";
import Members from "@/components/knesset/Members";
import Opposition from "@/components/opposition/Opposition";
import PartyMap from "@/components/PartyMap";
import { longDate } from "@/lib/format";
import { KNESSET_TEXT } from "@/lib/i18n/knesset";
import { votesMeta } from "@/lib/knesset";
import { ListSharesProvider } from "@/components/list-status/ListSharesProvider";
import { listSharesForRender } from "@/lib/list-shares-server";
import { PollSources, ProfileSources } from "@/components/Sources";
import PageHead from "@/components/PageHead";
import PartiesNow, { partiesNowApplies } from "@/components/parties/PartiesNow";
import SourcesBox from "@/components/SourcesBox";
import { allPolls } from "@/lib/data";
import { houseMap } from "@/lib/house-map";
import { editionPath, type Lang } from "@/lib/i18n";
import { pageText } from "@/lib/i18n/page-text";
import { partyDirectoryText } from "@/lib/i18n/party-directory";
export default async function PartiesIndexPage({ lang }: { lang: Lang }) {
  const t = partyDirectoryText(lang);
  const shares = await listSharesForRender();
  const now = partiesNowApplies();
  const p = pageText(lang);
  return (
    <div className="ix">
      <div className="wrap">
        {now && (
          <>
            <PageHead title={p("The parties")} standfirst={p("Every party in the Knesset, by the side it is on now. Open one for its offices and what became of its campaign pledges.")} />
          </>
        )}
        <ListSharesProvider shares={shares}>
          <PartyMap heading={now ? null : undefined} house={now ? houseMap(lang) : undefined} />
        </ListSharesProvider>
        {now && <PartiesNow lang={lang} />}
        {now && <Opposition lang={lang} />}
        <FamilyTree lang={lang} />
        {now && <Fold id="members" title={KNESSET_TEXT[lang].title} note={KNESSET_TEXT[lang].standfirst(longDate(votesMeta.since, lang))}><Members lang={lang} /></Fold>}
        <p>
          <Link href={editionPath("/ballot", lang) ?? "/ballot"}>
            {t.roster}: 2026
          </Link>
          .
        </p>
        {lang !== "en" ? (
          <p>
            {t.sourceNotice}{" "}
            <Link href="/parties?original=en" hrefLang="en">
              {t.original}
            </Link>
            .
          </p>
        ) : (
          <SourcesBox count={now ? 5 : allPolls.length + 5}>
            {!now && <>
              <PollSources />
              <li>
                <b>Campaign comparison:</b> Polling averages are our arithmetic
                from each pollster’s latest current poll above, weighted by the
                square root of sample size, each party over the polls where it
                passed the threshold.
              </li>
            </>}
            <ProfileSources />
            <li>
              <b>List count:</b>Historical reporting: Ynet, September 27, 2026.
              The saved CEC roster and its publication caveats are retained in
              the ballot directory.
            </li>
          </SourcesBox>
        )}
      </div>
    </div>
  );
}
