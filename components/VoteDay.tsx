import Link from "next/link";
import { callView } from "@/lib/calls";
import { HALL_WORDS } from "@/lib/hall/words";
import { editionPath, type Lang } from "@/lib/i18n";
import { pageText } from "@/lib/i18n/page-text";
import { voteDay, type VoteDay as Day } from "@/lib/vote-day";
import "./vote-day.css";

/** On the day of a big vote, and the day after: what it is, or how it went, and where to follow it. Nothing on any other day. */
export default function VoteDay({ lang, today }: { lang: Lang; /** YYYY-MM-DD in Israel. */ today: string }) {
  const v = voteDay(today), t = pageText(lang);
  if (!v) return null;
  return (
    <aside className="vote-day" data-testid="vote-day" data-state={v.state}>
      <p className="vd-when">{t(v.state === "today" ? "The Knesset is due to vote today" : "How the vote went")}</p>
      <p className="vd-title">{t(v.title)}</p>
      {v.state === "held" && <p>{t(v.for > v.against ? HALL_WORDS.passes : HALL_WORDS.fails, String(v.for), String(v.against))}</p>}
      <p className="vd-go"><Link href={editionPath(v.slug ? `/seats/${v.slug}` : "/", lang)!}>{t("See it in the 120 seats")}</Link><CallLink v={v} lang={lang} today={today} /></p>
    </aside>
  );
}
/** To the reader's own call on the vote. The 120 seats on the home page already say the rest. English only. */
export function CallLink({ v, lang, today }: { v: Day | null; lang: Lang; today: string }) {
  if (!v || lang !== "en" || (v.state === "today" && callView(v.id, today)!.closed)) return null;
  return <Link className="vd-call" href={`/call/${v.id}`}>{v.state === "held" ? "See how close your call was" : "Call the vote before it happens"}</Link>;
}
