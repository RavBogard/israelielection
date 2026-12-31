import { editionPath, locale, type Lang } from "@/lib/i18n";
import { EMBEDS } from "@/lib/i18n/embeds";
import { EXIT_LINE } from "@/lib/i18n/exit-line";
import { pageText } from "@/lib/i18n/page-text";

/** The credit line every embed ends with: the site and the page behind the widget, the as-of time, and where to get it. The terms of use are on /widgets. */
export default function EmbedFooter({
  dateLine,
  asOf,
  path = "/",
  lang = "en",
  widget,
  item,
}: {
  /** What kind of figures these are, where the date alone would mislead (a poll average, an exit estimate). */
  dateLine?: string;
  /** The instant (or date) the figures are as of; shown in Israel time. */
  asOf: string | null;
  /** The page on the site this widget comes from; the footer links to it. */
  path?: string;
  lang?: Lang;
  /** Opens /widgets on this widget. */
  widget?: string;
  item?: string;
}) {
  const loc = locale(lang),
    at = !asOf
      ? null
      : asOf.includes("T")
        ? `${new Intl.DateTimeFormat(loc, { timeZone: "Asia/Jerusalem", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(asOf))} ${EXIT_LINE[lang].israelTime}`
        : new Intl.DateTimeFormat(loc, { timeZone: "Asia/Jerusalem", year: "numeric", month: "short", day: "numeric" }).format(new Date(`${asOf}T12:00:00Z`));
  const to = (p: string, query = "") => `https://www.israelvotes.org${editionPath(p, lang) ?? p}?${query}utm_source=embed&utm_medium=widget&utm_campaign=${widget ?? "other"}`;
  return (
    <p className="embed-foot">
      <a href={to(path)} target="_blank" rel="noopener" data-out><b>Israel Votes</b>, israelvotes.org</a>.{" "}
      {at && (
        <>
          {EMBEDS[lang].asOf} <time dateTime={asOf!}>{at}</time>.{" "}
        </>
      )}
      {dateLine && `${dateLine}. `}
      <a href={to("/widgets", widget ? `w=${widget}${item ? `&item=${item}` : ""}&` : "")} target="_blank" rel="noopener" data-out>{pageText(lang)("Put this on your site")}</a>
    </p>
  );
}
