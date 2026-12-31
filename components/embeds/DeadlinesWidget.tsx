import { longDate, mediumDate } from "@/lib/format";
import { budgetDeadline, budgetElection, utjFree, utjReleased, watched } from "@/lib/government-endings";
import { governmentInOffice as g } from "@/lib/government-in-office";
import type { Lang } from "@/lib/i18n";
import { pageText } from "@/lib/i18n/page-text";
import { deadlineTitle } from "./deadline-title";
import DeadlineCalendar from "./DeadlineCalendar";

const SERVICE = "The coalition partners agreed to hold no final budget vote until it passes. By our count, United Torah Judaism may then vote against the government from {free}, and against the budget from {released}.";

/** The dates that could end the government, on a calendar; `only` shows one of them. Dates and words come from the same records as components/government/DeadlineBoard.tsx. */
export default function DeadlinesWidget({ lang, today, only }: { lang: Lang; /** YYYY-MM-DD in Israel. */ today: string; only?: string }) {
  const t = pageText(lang);
  const fill = (s: string) => s.replace("{free}", mediumDate(utjFree, lang)).replace("{released}", mediumDate(utjReleased, lang)).replace("{election}", longDate(budgetElection, lang));
  const items = watched.filter((w) => !only || w.id === only).map(({ id, ifMissed, step }) => ({ id, date: step.date, approx: !!step.approx, basis: step.basis, status: step.status, title: deadlineTitle(id, step.title, lang), ifMissed: fill(t(id === "service-law" ? SERVICE : ifMissed)) }));
  return <DeadlineCalendar lang={lang} rendered={today} from={g.sworn} to={budgetDeadline} items={items} heading={only ? undefined : t("Will Israel's government last?")} missed={t("If it is missed")}
    caption={t("One box for each day from {0}, when the government took office, to {1}, the last day to pass a budget.", mediumDate(g.sworn, lang), mediumDate(budgetDeadline, lang))} />;
}
