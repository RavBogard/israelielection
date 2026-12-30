import { keyDates } from "@/lib/gov-graphics";
import type { Lang } from "@/lib/i18n";
import KeyDatesChart from "./KeyDatesChart";
import Src from "./Src";
import "./gov-graphics.css";

/**
 * The days left before each deadline, as bars on one scale, then the ones already due. `ids` picks dates by their id in
 * data/government-in-office.json, for a page about one of them. `today` is YYYY-MM-DD in Israel.
 */
export default function KeyDates({ lang = "en", today, ids, heading = true, past = true }: { lang?: Lang; today: string; ids?: string[]; heading?: boolean; past?: boolean }) {
  const dates = keyDates().filter((d) => !ids || ids.includes(d.id));
  return (
    <KeyDatesChart lang={lang} rendered={today} heading={heading} past={past} dates={dates.map(({ id, date, title, basis, approx, status }) => ({ id, date, title, basis, approx, status }))}>
      <Src list={dates.map((d) => d.source)} lang={lang} />
    </KeyDatesChart>
  );
}
