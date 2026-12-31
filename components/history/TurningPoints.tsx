import Fold from "@/components/Fold";
import timelineJson from "@/data/timeline.json";
import { mediumDate } from "@/lib/format";
import type { Lang } from "@/lib/i18n";
import { historicalDate } from "@/lib/i18n/history";
import { pageText } from "@/lib/i18n/page-text";
import { translatedTool } from "@/lib/reference/catalog";
import type { Timeline } from "@/lib/timeline";
import { recent, turningPoints } from "@/lib/timeline-26";
import { TURNING_POINTS } from "@/lib/turning-points";
import "./turning-points.css";

/** The dates the rest of the site keeps pointing back to, 1977 to now, on the How it works page. The full record stays in data/timeline.json. */
export default function TurningPoints({ lang }: { lang: Lang }) {
  const t = pageText(lang), edition = translatedTool("tools:timeline", lang, timelineJson), record = edition.data as Timeline;
  const since = turningPoints().events.map((e) => ({ ...e, title: t(e.title), text: t(e.text), own: lang }));
  const events = [
    ...record.events.filter((_, i) => TURNING_POINTS.includes(timelineJson.events[i].date)).map((e) => ({ ...e, own: edition.contentLang })),
    ...since,
  ];
  return (
    <Fold id="timeline" title={t("Turning points since 1977")} note={t("{0} dates that explain how Israel got here, each with its source.", events.length)}>
      <ol className="tp">
        {events.map((e) => (
          <li key={e.date}>
            <time dateTime={e.date}>{mediumDate(e.date, lang)}</time>
            <div lang={e.own} dir="auto">
              <h3>{e.title}</h3>
              <p>{e.text}</p>
              <p className="fig-src"><a href={e.source.url}>{e.source.name}{e.source.date ? `, ${historicalDate(e.source.date, lang)}` : ""}</a></p>
            </div>
          </li>
        ))}
      </ol>
      <p className="fig-src">{t("Checked {0}.", mediumDate(recent.checked, lang))}</p>
    </Fold>
  );
}
