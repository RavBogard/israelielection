import Link from "next/link";
import { callView, calls } from "@/lib/calls";
import { israelDate } from "@/lib/home-since";
import { editionPath, type Lang } from "@/lib/i18n";
import { pageText } from "@/lib/i18n/page-text";
import { resultsNow } from "@/lib/results-live";
import { weeklies } from "@/lib/weekly";
import "./go-on.css";

/**
 * Where to go from the Coalition Builder and the vote map. Most readers open the site there and never pass through the
 * home page. The weekly edition and the votes to call are in English only.
 */
export default function GoOn({ lang }: { lang: Lang }) {
  const t = pageText(lang), en = lang === "en", open = en ? openCall() : undefined;
  return (
    <nav className="go-on" aria-label={t("More to explore")}>
      <p><Link href={editionPath("/", lang)!}><b>{t("The Knesset’s 120 seats")}</b> {t("Swipe through the votes, past governments and what could happen next.")}</Link></p>
      {en && weeklies[0] && <p><Link href={`/news/${weeklies[0].date}`}><b>The week in 120 seats</b> {weeklies[0].title}</Link></p>}
      {open && <p><Link href={`/call/${open.id}`}><b>Call the vote</b> {open.title} Place each party, then send your guess to a friend.</Link></p>}
    </nav>
  );
}
/** The next vote a reader can still call. */
export const openCall = () => { const today = israelDate(resultsNow()); return calls.find((c) => !callView(c.id, today)!.closed); };
