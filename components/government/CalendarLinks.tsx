import { calendarPath, webcalUrl } from "@/lib/deadline-calendar";
import type { Lang } from "@/lib/i18n";
import { pageText } from "@/lib/i18n/page-text";
import "./calendar-links.css";

/** Three ways to put the deadlines in the reader's own calendar, under the chart of the dates. */
export default function CalendarLinks({ lang }: { lang: Lang }) {
  const t = pageText(lang);
  return (
    <div className="cal-links" data-testid="calendar-links">
      <h3>{t("Put these dates in your calendar")}</h3>
      <ul>
        <li><a href={`https://calendar.google.com/calendar/r?cid=${encodeURIComponent(webcalUrl(lang))}`}><bdi>Google</bdi></a></li>
        <li><a href={webcalUrl(lang)}><bdi>Apple, Outlook</bdi></a></li>
        <li><a href={calendarPath(lang)} download={`israel-votes-${lang}.ics`}>{t("Download the file")}</a></li>
      </ul>
      <p>{t("With the first two, your calendar changes by itself when a date moves. A downloaded file stays as it is.")}</p>
    </div>
  );
}
