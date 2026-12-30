import Link from "next/link";
import { SourceItems } from "@/components/SourceList";
import { COMMUNITY_TOWNS } from "@/lib/communities-2026";
import { editionPath, type Lang } from "@/lib/i18n";
import { pageDict, pageText } from "@/lib/i18n/page-text";
import { communityClauses } from "@/lib/partner-voters";
import { communityStrings } from "./block-strings";
import ClauseLinks from "@/components/government/ClauseLinks";
import CommunitySides from "./CommunitySides";
import "./government-voters.css";

/** A community page's opening block: how its towns voted by side of the government, and the agreement clauses that bear on it. */
export default function CommunityGovernment({ slug, lang = "en" }: { slug: string; lang?: Lang }) {
  if (!(slug in COMMUNITY_TOWNS)) return null;
  const t = pageText(lang), clauses = communityClauses(slug);
  return (
    <section className="gv gv-community" aria-labelledby="gvc-h">
      <h2 id="gvc-h">{t("These voters and the government")}</h2>
      <CommunitySides slug={slug} dict={pageDict(lang, communityStrings(slug))} lang={lang} />
      {clauses.length > 0 && (
        <>
          <h3>{t("In the coalition agreements")}</h3>
          <dl>
            {clauses.map((c) => (
              <div key={c.id}>
                <dt>{t(c.title)}</dt>
                <dd>{t(c.text)} <span className="fig-src"><ClauseLinks refs={c.refs} lang={lang} />{c.sources.length > 0 && <>; <SourceItems list={c.sources} lang={lang} /></>}</span></dd>
              </div>
            ))}
          </dl>
          <p className="fig-note"><Link href={editionPath("/government/agreements", lang)!}>{t("All the clauses, and which promises have been kept")}</Link></p>
        </>
      )}
    </section>
  );
}
