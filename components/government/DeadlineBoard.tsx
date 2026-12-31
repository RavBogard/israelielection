import Src from "@/components/gov-graphics/Src";
import { longDate, mediumDate } from "@/lib/format";
import { budgetElection, utjFree, utjReleased, watched } from "@/lib/government-endings";
import type { Lang } from "@/lib/i18n";
import { GOV_GRAPHICS } from "@/lib/i18n/gov-graphics";
import { pageText } from "@/lib/i18n/page-text";
import DeadlineCards from "./DeadlineCards";
import "@/components/gov-graphics/gov-graphics.css";
import "./deadline-board.css";

/**
 * The dates that could end the government: days left, and what follows if each is missed. On the deadline page, the
 * home page and other people's sites (/embed/deadlines). Dates and states come from data/government-in-office.json,
 * the consequences from `watch` in data/government-endings.json. No odds. `today` is YYYY-MM-DD in Israel.
 */
export default function DeadlineBoard({ lang = "en", today, heading, sources = true, compact = false, only }: { /** One date alone, by its id: the small countdown widget. */ only?: string; /** Days, name and date only, three across: the home page. */ compact?: boolean; lang?: Lang; today: string; heading?: string; sources?: boolean }) {
  const t = pageText(lang), titles = GOV_GRAPHICS[lang].dates.titles;
  const fill = (s: string) => s.replace("{free}", mediumDate(utjFree, lang)).replace("{released}", mediumDate(utjReleased, lang)).replace("{election}", longDate(budgetElection, lang));
  const items = watched.filter((w) => !only || w.id === only).map(({ id, ifMissed, step }) => ({ id, date: step.date, approx: !!step.approx, basis: step.basis, status: step.status, title: titles[id] ?? step.title, ifMissed: fill(t(ifMissed)) }));
  return (
    <section className={`db${compact ? " db-compact" : ""}${only ? " db-one" : ""}`} aria-label={heading ?? t("The dates that could end it")} data-testid="deadline-board">
      {heading && <h2 className="db-h">{heading}</h2>}
      <DeadlineCards title={heading || compact ? "h3" : "h2"} lang={lang} rendered={today} items={items} missed={compact ? null : t("If it is missed")} />
      {sources && <Src lang={lang} list={watched.map((w) => w.step.source)} />}
    </section>
  );
}
