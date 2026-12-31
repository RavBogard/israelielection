import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import CallVote from "@/components/call/CallVote";
import { callStrings } from "@/components/call/words";
import OwnWords from "@/components/OwnWords";
import PageHead from "@/components/PageHead";
import { SourceItems } from "@/components/SourceList";
import { callView, calls, seatColors } from "@/lib/calls";
import { alternates, localizedAlternates } from "@/lib/canonical";
import { israelDate } from "@/lib/home-since";
import { editionPath, type Lang } from "@/lib/i18n";
import { pageDict, pageText } from "@/lib/i18n/page-text";
import { ownWordsForCall } from "@/lib/own-words";
import { resultsNow } from "@/lib/results-live";

export const callParams = () => calls.map((c) => ({ vote: c.id }));

export function callMetadata(vote: string, lang: Lang): Metadata {
  const c = calls.find((x) => x.id === vote);
  if (!c) return {};
  const t = pageText(lang), title = t(c.title), url = editionPath(`/call/${vote}`, lang)!, description = t("Make your call, then send it to a friend. They see yours only after making their own."), images = [{ url: `/api/card/call/${vote}${lang === "en" ? "" : `?lang=${lang}`}`, width: 1200, height: 630, alt: title }];
  return { title, description, alternates: (lang === "en" ? alternates : localizedAlternates)(url), openGraph: { title, description, url, images }, twitter: { card: "summary_large_image", title, description, images } };
}

/** /call/<vote>: call a vote before it happens. In English and Hebrew. */
export default function CallPage({ vote, lang }: { vote: string; lang: Lang }) {
  const c = callView(vote, israelDate(resultsNow()), lang), t = pageText(lang);
  if (!c) notFound();
  const others = calls.filter((x) => x.id !== c.id), pair = lang === "en" ? ownWordsForCall(c.id) : null;
  return (
    <div className="wrap">
      <PageHead title={c.title} standfirst={c.what}><p className="ph-meta">{t("Call the vote")}</p></PageHead>
      <CallVote call={c} colors={seatColors(c)} lang={lang} dict={pageDict(lang, callStrings())} />
      {pair && <OwnWords pair={pair} />}
      <section className="cv-more">
        <p>{c.after} {t("Passing takes more votes for than against. Sitting out does not count.")}</p>
        <p>{t("We do not show odds or what other readers called, because we do not keep it. The four who broke with the coalition on its first day are Elyasaf Peretz, Sharon Sharabi, Meir Porush and Elyakim Stark. One Likud member was absent that day and is counted here with the party.")}</p>
        <p className="fig-src">{t("Sources")}: <SourceItems list={c.sources} lang={lang} /></p>
        <ul className="gh-links">{others.map((x) => <li key={x.id}><Link href={editionPath(`/call/${x.id}`, lang)!}>{t("Call another: {0}", t(x.title))}</Link></li>)}<li><Link href={editionPath("/government/how-it-could-end", lang)!}>{t("Every date, and every way it could end")}</Link></li></ul>
      </section>
    </div>
  );
}
