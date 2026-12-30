import { parties } from "./data";
import { governmentInOffice as g, ROLES, type Role } from "./government-in-office";
import type { Lang } from "./i18n";
import { GOV_GRAPHICS } from "./i18n/gov-graphics";

/** Where a list that ran stands now: one of the government's roles, split between them, or out of the Knesset. */
export type ListSide = Role | "split" | "none";
export const LIST_SIDES: ListSide[] = [...ROLES.slice(0, 3), "split", "opposition", "none"];

/** A list's side and seats today, from the factions elected on it. A list whose factions took different roles is split. */
export function listToday(id: string): { side: ListSide; seats: number } {
  const own = g.factions.filter((f) => (f.partyId ?? f.id) === id), roles = [...new Set(own.map((f) => f.role))];
  return { side: roles.length > 1 ? "split" : roles[0] ?? "none", seats: own.reduce((n, f) => n + f.seats, 0) };
}

type Words = { standfirst: string; knesset: string; split: string; none: string; key: string; seats: string };
const WORDS: Record<Lang, Words> = {
  en: { standfirst: "Where the government's partners, its outside support and the opposition agree and differ, by each list's campaign answers. Open a row for each party's own words.", knesset: "In the Knesset", split: "Split since the vote", none: "Won no seats", key: "Bars over the columns show each list's side now:", seats: "seats today" },
  he: { standfirst: "על מה מסכימות וחלוקות שותפות הממשלה, התומכות מבחוץ והאופוזיציה, לפי תשובות הרשימות בבחירות. פתחו שורה לקריאת דברי המפלגות.", knesset: "בכנסת", split: "התפצלה אחרי הבחירות", none: "בלי מנדטים", key: "הפסים שמעל העמודות מראים את הצד של כל רשימה היום:", seats: "מנדטים היום" },
  ar: { standfirst: "أين يتفق شركاء الحكومة وداعموها من الخارج والمعارضة وأين يختلفون، بحسب إجابات القوائم في الحملة. افتحوا صفًا لقراءة كلام كل حزب.", knesset: "في الكنيست", split: "انقسمت بعد الانتخابات", none: "بلا مقاعد", key: "الأشرطة فوق الأعمدة تبيّن موقع كل قائمة الآن:", seats: "المقاعد اليوم" },
  fa: { standfirst: "شریکان دولت، حامیان بیرونی و اپوزیسیون کجا هم‌نظرند و کجا نه، بر پایهٔ پاسخ‌های فهرست‌ها در کارزار. برای خواندن سخن هر حزب یک ردیف را باز کنید.", knesset: "در کنست", split: "پس از انتخابات تقسیم شد", none: "بدون کرسی", key: "نوارهای بالای ستون‌ها جایگاه کنونی هر فهرست را نشان می‌دهند:", seats: "کرسی‌های امروز" },
  de: { standfirst: "Worin sich Regierungspartner, Unterstützer von außen und Opposition einig sind und worin nicht, nach den Wahlkampfantworten der Listen. Zeile öffnen, um die Worte jeder Partei zu lesen.", knesset: "In der Knesset", split: "Seit der Wahl gespalten", none: "Ohne Sitze", key: "Balken über den Spalten zeigen, wo jede Liste heute steht:", seats: "Sitze heute" },
  fr: { standfirst: "Où les partenaires du gouvernement, ses soutiens extérieurs et l'opposition s'accordent ou divergent, selon les réponses des listes pendant la campagne. Ouvrez une ligne pour lire chaque parti.", knesset: "À la Knesset", split: "Divisée depuis le vote", none: "Sans siège", key: "Les barres au-dessus des colonnes indiquent la position actuelle de chaque liste :", seats: "sièges aujourd'hui" },
  zh: { standfirst: "按各名单竞选时的回答，查看执政伙伴、外部支持者与反对派的共识和分歧。展开一行可阅读各党原话。", knesset: "议会内名单", split: "选后分裂", none: "无席位", key: "各列上方的色条表示该名单目前站在哪一边：", seats: "当前席位" },
};
export const compareWords = (lang: Lang) => WORDS[lang];
export const sideLabel = (s: ListSide, lang: Lang) => (s === "split" ? WORDS[lang].split : s === "none" ? WORDS[lang].none : GOV_GRAPHICS[lang].roles[s]);
/** The government's lists, those split or outside included, for the comparison's presets. */
export const listsOn = (sides: ListSide[]) => parties.filter((p) => sides.includes(listToday(p.id).side)).map((p) => p.id);
