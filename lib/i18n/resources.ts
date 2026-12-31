import type { Lang } from "./index";
/** The name of the plain list of every page, under the search box. */
const TITLE: Record<Lang, string> = {"en": "All resources", "he": "כל המשאבים", "ar": "جميع الموارد", "fa": "همه منابع", "de": "Alle Materialien", "fr": "Toutes les ressources", "zh": "全部资源"};
export const resourcesText = (lang: Lang) => ({ title: TITLE[lang] });
