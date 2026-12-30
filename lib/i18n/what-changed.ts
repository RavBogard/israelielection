import type { Lang } from "./index";

/**
 * The newest events of data/timeline-26.json as lines in each edition, keyed by the event's source address, with the
 * part of the home page and of the government page each one bears on. An event with no entry here shows in English,
 * marked as English. Events only: never "stronger" or "weaker". Hebrew written fresh, not translated.
 */
export const WHAT_CHANGED: Record<Lang, string> = {
  en: "What changed", he: "מה השתנה", ar: "ما الذي تغيّر", fa: "چه چیزی تغییر کرد", de: "Was sich geändert hat", fr: "Ce qui a changé", zh: "最新变化",
};

export const EVENT_LINES: Record<string, { home: string; government: string; text: Partial<Record<Lang, string>> }> = {
  "https://www.theyeshivaworld.com/news/israel-news/2639728/motions-rejected-knesset-turns-back-first-opposition-bids-to-topple-eisenkot-government.html": {
    home: "#gh-ends", government: "#gio-end",
    text: {
      he: "שתי הצעות אי־אמון של האופוזיציה קיבלו 40 ו־41 קולות, ונדרשו להן 61. בנט נמנע בשתיהן.",
      ar: "حصل اقتراحان من المعارضة لحجب الثقة على 40 و41 صوتًا، وكان المطلوب 61. امتنع بينيت في المرتين.",
      fa: "دو طرح عدم اعتماد اپوزیسیون 40 و 41 رأی آورد، در حالی که 61 رأی لازم بود. بنت در هر دو رأی ممتنع داد.",
      de: "Zwei Misstrauensanträge der Opposition erhielten 40 und 41 Stimmen. Nötig waren 61. Bennett enthielt sich bei beiden.",
      fr: "Deux motions de censure de l'opposition ont obtenu 40 et 41 voix. Il en fallait 61. Bennett s'est abstenu les deux fois.",
      zh: "反对派的两项不信任动议分别获得40票和41票，而通过需要61票。贝内特两次都弃权。",
    },
  },
  "https://www.jpost.com/israel-news/politics-and-diplomacy/article-919151": {
    home: "#gh-who", government: "#gio-who",
    text: {
      en: "The Knesset approved its committees by 61 to 44. Ahmad Tibi of the Joint List became chair of the Health Committee, one of three Arab members to lead a committee.",
      he: "הכנסת אישרה את הרכב הוועדות ברוב של 61 מול 44. אחמד טיבי מהרשימה המשותפת התמנה ליו״ר ועדת הבריאות, אחד משלושה חברי כנסת ערבים בראש ועדות.",
      ar: "أقرّ الكنيست لجانه بأغلبية 61 مقابل 44. وأصبح أحمد الطيبي من القائمة المشتركة رئيسًا للجنة الصحة، وهو واحد من ثلاثة أعضاء عرب يرأسون لجانًا.",
      fa: "کنست ترکیب کمیته‌ها را با 61 رأی در برابر 44 تصویب کرد. احمد طیبی از فهرست مشترک رئیس کمیتهٔ بهداشت شد؛ یکی از سه نمایندهٔ عرب که ریاست کمیته‌ای را دارند.",
      de: "Die Knesset billigte ihre Ausschüsse mit 61 zu 44. Ahmad Tibi von der Gemeinsamen Liste leitet nun den Gesundheitsausschuss, als einer von drei arabischen Abgeordneten an der Spitze eines Ausschusses.",
      fr: "La Knesset a approuvé ses commissions par 61 voix contre 44. Ahmad Tibi, de la Liste commune, préside celle de la santé ; il est l'un des trois députés arabes à diriger une commission.",
      zh: "议会以61票对44票通过各委员会名单。联合名单的艾哈迈德·提比出任卫生委员会主席，是三位担任委员会主席的阿拉伯议员之一。",
    },
  },
  "https://www.timesofisrael.com/mansour-abbas-said-to-set-one-month-deadline-for-eisenkot-to-include-raam-in-coalition/": {
    home: "#gh-holds", government: "#gio-dates",
    text: {
      he: "ערוץ 12 דיווח שמנסור עבאס נתן לאיזנקוט חודש כדי לצרף את רע״ם לקואליציה.",
      ar: "أفادت القناة 12 بأن منصور عباس أمهل آيزنكوت شهرًا لضم القائمة العربية الموحدة إلى الائتلاف.",
      fa: "کانال 12 گزارش داد که منصور عباس یک ماه به آیزنکوت فرصت داده است تا رعام را وارد ائتلاف کند.",
      de: "Kanal 12 berichtete, Mansour Abbas habe Eisenkot einen Monat Zeit gegeben, Ra'am in die Koalition aufzunehmen.",
      fr: "Selon la chaîne 12, Mansour Abbas a donné un mois à Eisenkot pour faire entrer Ra'am dans la coalition.",
      zh: "第12频道报道，曼苏尔·阿巴斯给埃森科特一个月时间，让拉阿姆党加入执政联盟。",
    },
  },
};
