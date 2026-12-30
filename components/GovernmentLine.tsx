import Link from "next/link";
import { listName } from "@/components/results/names";
import { editionPath, locale, type Lang } from "@/lib/i18n";
import { FACTION_NAMES, personName, STANDING } from "@/lib/i18n/standing-home";
import type { StandingGovernment } from "@/lib/standing-home";

/**
 * The masthead's one line on every page while a government is in office, in the place the exit polls and the count
 * held before it: the prime minister, the coalition's seats and who supports it from outside, linking to
 * /government. The home page leads with the same facts, so the line is hidden there (site-nav.css).
 */
export default function GovernmentLine({ government, lang = "en" }: { government: StandingGovernment; lang?: Lang }) {
  const t = STANDING[lang], n = (x: number) => x.toLocaleString(locale(lang));
  const lists = (role: string) => government.lists.filter((l) => l.role === role);
  const seats = (role: string) => lists(role).reduce((a, l) => a + l.seats, 0);
  const total = government.lists.reduce((a, l) => a + l.seats, 0), support = lists("support");
  const name = (l: { id: string; name: string }) => FACTION_NAMES[l.id]?.[lang] ?? listName(l, lang).text;
  return (
    <div className="exit-line gov-line">
      <Link href={editionPath("/government", lang) ?? "/government"} className="row">
        <span className="el-lead">{t.heading}</span>
        <ul>
          <li><bdi>{personName(government.person, lang)}</bdi></li>
          <li>{t.coalition} <b>{t.seatsOf(n(seats("coalition")), n(total))}</b></li>
          {support.length > 0 && <li>{t.support} <b>{t.withSeats(support.map(name).join(", "), n(seats("support")))}</b></li>}
        </ul>
      </Link>
    </div>
  );
}
