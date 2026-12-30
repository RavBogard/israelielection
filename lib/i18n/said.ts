import { mediumDate } from "@/lib/format";
import type { Lang } from "./index";
import { PAGES, pageText } from "./page-text";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** "Eisenkot, Times of Israel, Sep 26, 2026" in an edition: the speaker's name and the date are translated, the outlet stays as published. */
export function saidIn(said: string, lang: Lang): string {
  if (lang === "en") return said;
  if (PAGES[lang][said]) return PAGES[lang][said];
  const m = /^(.*), (\w{3}) (\d{1,2}), (\d{4})$/.exec(said);
  if (!m) return said;
  const parts = m[1].split(", ");
  const who = parts.length > 1 ? [pageText(lang)(parts[0]), ...parts.slice(1)] : [PAGES[lang][parts[0]] ?? parts[0]];
  return `${who.join(", ")}, ${mediumDate(`${m[4]}-${String(MONTHS.indexOf(m[2]) + 1).padStart(2, "0")}-${m[3].padStart(2, "0")}`, lang)}`;
}
