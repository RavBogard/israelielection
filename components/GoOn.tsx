import Link from "next/link";
import { CALL_LANGS, callView, calls } from "@/lib/calls";
import { israelDate } from "@/lib/home-since";
import { editionPath, type Lang } from "@/lib/i18n";
import { pageText } from "@/lib/i18n/page-text";
import { resultsNow } from "@/lib/results-live";
import { weeklies } from "@/lib/weekly";
import "./go-on.css";

/**
 * Where to go from the Coalition Builder and the vote map. Most readers open the site there and never pass through the
 * home page. The weekly edition is in English only, and the votes to call in English and Hebrew.
 */
export default function GoOn({ lang }: { lang: Lang }) {
  const t = pageText(lang), en = lang === "en", open = CALL_LANGS.includes(lang) ? openCall() : undefined;
  return (
    <nav className="go-on" aria-label={t("More to explore")}>
      <p><Link href={editionPath("/", lang)!}><b>{t("The Knesset’s 120 seats")}</b> {t("Swipe through the votes, past governments and what could happen next.")}</Link></p>
      {en && weeklies[0] && <p><Link href={`/news/${weeklies[0].date}`}><b>The week in 120 seats</b> {weeklies[0].title}</Link></p>}
      {open && <p><Link href={editionPath(`/call/${open.id}`, lang)!}><b>{t("Call the vote")}</b> {t(open.title)} {t("Place each party, then send your guess to a friend.")}</Link></p>}
    </nav>
  );
}
/** The next vote a reader can still call. */
export const openCall = () => { const today = israelDate(resultsNow()); return calls.find((c) => !callView(c.id, today)!.closed); };
