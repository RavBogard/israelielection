import type { Lang } from "@/lib/i18n";
import { GOV_GRAPHICS } from "@/lib/i18n/gov-graphics";
import { pageText } from "@/lib/i18n/page-text";

/** A deadline's name in a widget. The law's own name, "Basic Law: Service", tells a reader abroad nothing, and "draft law" reads as an unfinished one. */
export const deadlineTitle = (id: string, title: string, lang: Lang) => (id === "service-law" ? pageText(lang)("Law on military service due") : GOV_GRAPHICS[lang].dates.titles[id] ?? title);
