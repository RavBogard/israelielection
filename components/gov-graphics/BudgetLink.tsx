import { budgetLink } from "@/lib/gov-graphics";
import type { Lang } from "@/lib/i18n";
import BudgetLinkChart from "./BudgetLinkChart";
import Src from "./Src";
import "./gov-graphics.css";

/** How the service law and the budget are tied: one time axis, with a slider for the day the law passes. `today` is YYYY-MM-DD in Israel. */
export default function BudgetLink({ lang = "en", today, heading = true }: { lang?: Lang; today: string; heading?: boolean }) {
  const { sources, ...dates } = budgetLink();
  return <BudgetLinkChart lang={lang} rendered={today} heading={heading} {...dates}><Src list={sources} lang={lang} /></BudgetLinkChart>;
}
