import type { Lang } from "./index";

/** /results once the result is final (components/results/FinalResult.tsx). Numbers and dates arrive formatted. */
export type FinalText = {
  standfirst: (v: { election: string; certified: string; yes: string; no: string; abstained: string }) => string;
  aria: (summary: string) => string;
  eligible: string;
  voted: string;
  turnout: string;
  valid: string;
  invalid: string;
  noSeat: string;
  since: string;
  now: string;
  source: string;
};

const en: FinalText = {
  standfirst: (v) => `The final result of the ${v.election} election. The Central Elections Committee approved it on ${v.certified} by ${v.yes} votes to ${v.no}, with ${v.abstained} abstentions.`,
  aria: (s) => `Final seats by bloc, out of 120: ${s}. A majority is 61.`,
  eligible: "Eligible voters",
  voted: "Voted",
  turnout: "Turnout",
  valid: "Valid votes",
  invalid: "Invalid votes",
  noSeat: "Votes for lists that won no seats",
  since: "Blocs are shown as they stood on election day. Since then United Torah Judaism has joined Gadi Eisenkot's government, and B'Yachad has split.",
  now: "The government now",
  source: "Votes: ",
};
const he: FinalText = {
  standfirst: (v) => `התוצאות הסופיות של הבחירות שנערכו ב־${v.election}. ועדת הבחירות המרכזית אישרה אותן ב־${v.certified} ברוב של ${v.yes} מול ${v.no}, ו־${v.abstained} נמנעו.`,
  aria: (s) => `המנדטים הסופיים לפי גוש, מתוך 120: ${s}. הרוב הוא 61.`,
  eligible: "בעלי זכות בחירה",
  voted: "הצביעו",
  turnout: "אחוז ההצבעה",
  valid: "קולות כשרים",
  invalid: "קולות פסולים",
  noSeat: "קולות לרשימות שלא נכנסו לכנסת",
  since: "הגושים מוצגים כפי שהיו ביום הבחירות. מאז הצטרפה יהדות התורה לממשלת גדי איזנקוט, וביחד התפצלה.",
  now: "הממשלה כיום",
  source: "הקולות: ",
};
const ar: FinalText = {
  standfirst: (v) => `النتيجة النهائية لانتخابات ${v.election}. صادقت عليها لجنة الانتخابات المركزية في ${v.certified}: المؤيدون ${v.yes}، المعارضون ${v.no}، الممتنعون ${v.abstained}.`,
  aria: (s) => `المقاعد النهائية بحسب الكتلة، من أصل 120: ${s}. الأغلبية 61.`,
  eligible: "أصحاب حق الاقتراع",
  voted: "المصوّتون",
  turnout: "نسبة التصويت",
  valid: "الأصوات الصالحة",
  invalid: "الأصوات الباطلة",
  noSeat: "أصوات لقوائم لم تحصل على مقاعد",
  since: "تظهر الكتل كما كانت يوم الانتخابات. ومنذ ذلك الحين انضمت يهدوت هتوراه إلى حكومة غادي آيزنكوت، وانقسمت قائمة بياحد.",
  now: "الحكومة الآن",
  source: "الأصوات: ",
};
const fa: FinalText = {
  standfirst: (v) => `نتیجهٔ نهایی انتخابات ${v.election}. کمیتهٔ مرکزی انتخابات آن را در ${v.certified} با ${v.yes} رأی موافق، ${v.no} رأی مخالف و ${v.abstained} رأی ممتنع تأیید کرد.`,
  aria: (s) => `کرسی‌های نهایی به تفکیک بلوک، از ۱۲۰: ${s}. اکثریت ۶۱ است.`,
  eligible: "واجدان شرایط رأی",
  voted: "رأی‌دهندگان",
  turnout: "مشارکت",
  valid: "آرای معتبر",
  invalid: "آرای باطله",
  noSeat: "آرای فهرست‌هایی که کرسی نگرفتند",
  since: "بلوک‌ها همان‌گونه که در روز انتخابات بودند نشان داده شده‌اند. از آن پس یهودیت متحد تورات به دولت گادی آیزنکوت پیوسته و فهرست بیاحد دو پاره شده است.",
  now: "دولت کنونی",
  source: "آرا: ",
};
const de: FinalText = {
  standfirst: (v) => `Das Endergebnis der Wahl vom ${v.election}. Der Zentrale Wahlausschuss bestätigte es am ${v.certified} mit ${v.yes} zu ${v.no} Stimmen bei ${v.abstained} Enthaltungen.`,
  aria: (s) => `Endgültige Sitze nach Block, von 120: ${s}. Die Mehrheit liegt bei 61.`,
  eligible: "Wahlberechtigte",
  voted: "Abgegebene Stimmen",
  turnout: "Wahlbeteiligung",
  valid: "Gültige Stimmen",
  invalid: "Ungültige Stimmen",
  noSeat: "Stimmen für Listen ohne Sitz",
  since: "Die Blöcke sind so dargestellt, wie sie am Wahltag bestanden. Seitdem ist das Vereinigte Tora-Judentum (UTJ) der Regierung von Gadi Eisenkot beigetreten, und B'Yachad hat sich gespalten.",
  now: "Die Regierung heute",
  source: "Stimmen: ",
};
const fr: FinalText = {
  standfirst: (v) => `Le résultat définitif de l'élection du ${v.election}. La Commission électorale centrale l'a approuvé le ${v.certified} par ${v.yes} voix contre ${v.no}, avec ${v.abstained} abstentions.`,
  aria: (s) => `Sièges définitifs par bloc, sur 120 : ${s}. La majorité est de 61.`,
  eligible: "Électeurs inscrits",
  voted: "Votants",
  turnout: "Participation",
  valid: "Suffrages valides",
  invalid: "Bulletins nuls",
  noSeat: "Voix pour des listes sans siège",
  since: "Les blocs sont présentés tels qu'ils étaient le jour du vote. Depuis, le Judaïsme unifié de la Torah (UTJ) a rejoint le gouvernement de Gadi Eisenkot et B'Yachad s'est scindé.",
  now: "Le gouvernement aujourd'hui",
  source: "Voix : ",
};
const zh: FinalText = {
  standfirst: (v) => `${v.election}选举的最终结果。中央选举委员会于${v.certified}以${v.yes}票赞成、${v.no}票反对、${v.abstained}票弃权予以批准。`,
  aria: (s) => `各阵营最终席位（共120席）：${s}。过半数为61席。`,
  eligible: "合格选民",
  voted: "投票人数",
  turnout: "投票率",
  valid: "有效票",
  invalid: "无效票",
  noSeat: "投给未获席位名单的票",
  since: "阵营按选举日当天的情况显示。此后，联合妥拉犹太教（UTJ）加入了加迪·艾森科特政府，B'Yachad名单已分裂。",
  now: "现任政府",
  source: "票数：",
};
export const FINAL: Record<Lang, FinalText> = { en, he, ar, fa, de, fr, zh };
