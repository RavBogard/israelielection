import type { Lang } from "./index";

/** The 2026 election archive: the edition page's section, and the line on each page it holds. */
type Entry = { path: "/polls" | "/forecast" | "/ballot"; title: string; text: string };
type Copy = { title: string; intro: string; part: string; entries: Entry[] };
const entries = (polls: [string, string], forecast: [string, string], ballot: [string, string]): Entry[] =>
  ([["/polls", polls], ["/forecast", forecast], ["/ballot", ballot]] as const).map(([path, [title, text]]) => ({ path, title, text }));

export const ARCHIVE: Record<Lang, Copy> = {
  en: {
    title: "2026 election archive",
    intro: "The campaign as it was recorded. These pages stay at their old addresses.",
    part: "Part of the 2026 election archive",
    entries: entries(["Campaign polls", "Every seat poll, and how close each pollster came."], ["Our forecast", "What the site predicted, scored against the final result."], ["Every ballot list", "All the lists that ran, with their letters."]),
  },
  he: {
    title: "ארכיון בחירות 2026",
    intro: "מערכת הבחירות כפי שתועדה. הדפים נשארים בכתובות הקודמות שלהם.",
    part: "חלק מארכיון בחירות 2026",
    entries: entries(["סקרי מערכת הבחירות", "כל סקרי המנדטים, וכמה התקרב כל מכון לתוצאה."], ["התחזית שלנו", "מה חזה האתר, מול התוצאה הסופית."], ["כל הרשימות", "כל הרשימות שהתמודדו, עם אותיות הפתק."]),
  },
  ar: {
    title: "أرشيف انتخابات 2026",
    intro: "الحملة كما سُجّلت. تبقى هذه الصفحات على عناوينها السابقة.",
    part: "جزء من أرشيف انتخابات 2026",
    entries: entries(["استطلاعات الحملة", "كل استطلاعات المقاعد، ومدى اقتراب كل معهد من النتيجة."], ["توقعاتنا", "ما توقعه الموقع مقارنةً بالنتيجة النهائية."], ["جميع القوائم", "كل القوائم التي خاضت الانتخابات مع أحرفها."]),
  },
  fa: {
    title: "بایگانی انتخابات ۲۰۲۶",
    intro: "کارزار انتخاباتی همان‌گونه که ثبت شد. نشانی این صفحه‌ها تغییر نکرده است.",
    part: "بخشی از بایگانی انتخابات ۲۰۲۶",
    entries: entries(["نظرسنجی‌های انتخاباتی", "همهٔ نظرسنجی‌های کرسی‌ها و میزان نزدیکی هر مؤسسه به نتیجه."], ["پیش‌بینی ما", "پیش‌بینی سایت در برابر نتیجهٔ نهایی."], ["همهٔ فهرست‌ها", "همهٔ فهرست‌های شرکت‌کننده با حروفشان."]),
  },
  de: {
    title: "Archiv der Wahl 2026",
    intro: "Der Wahlkampf, wie er festgehalten wurde. Diese Seiten behalten ihre alten Adressen.",
    part: "Teil des Archivs der Wahl 2026",
    entries: entries(["Umfragen im Wahlkampf", "Alle Sitzumfragen und wie nah jedes Institut am Ergebnis lag."], ["Unsere Prognose", "Was die Website vorhersagte, gemessen am Endergebnis."], ["Alle Wahllisten", "Alle angetretenen Listen mit ihren Buchstaben."]),
  },
  fr: {
    title: "Archives des élections de 2026",
    intro: "La campagne telle qu’elle a été consignée. Ces pages gardent leur ancienne adresse.",
    part: "Fait partie des archives des élections de 2026",
    entries: entries(["Sondages de la campagne", "Tous les sondages en sièges, et l’écart de chaque institut avec le résultat."], ["Notre prévision", "Ce que le site avait prévu, comparé au résultat final."], ["Toutes les listes", "Toutes les listes en lice, avec leurs lettres."]),
  },
  zh: {
    title: "2026年选举档案",
    intro: "竞选活动的原始记录。这些页面的网址保持不变。",
    part: "属于2026年选举档案",
    entries: entries(["竞选民调", "所有席位民调，以及各机构与结果的差距。"], ["我们的预测", "本站的预测与最终结果的对比。"], ["全部参选名单", "所有参选名单及其选票字母。"]),
  },
};
