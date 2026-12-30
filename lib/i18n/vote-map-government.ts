/** The vote map's government view (lib/camps.ts) and its 2026 status lines, in every edition. */
import type { Lang } from "./index";

export type GovernmentMapText = {
  intro: string; view: string; coalition: string; raam: string; jl: string; opposition: string; none: string;
  lead: string; tie: string; under: string; between: string; over: string; note: string; families: string;
  moves: string; movesNote: string; change: string; points: string; ready: string; failed: string; unavailable: string; colors: string; here: string;
  sides: string; sidesScale: string; sidesNote: string; votesChange: string; gained: string; lost: string; most: string; largest: string;
};
const copy: Record<Lang, GovernmentMapText> = {
  en: {
    intro: "How every town voted in 2026 and 2022, for the parties in government, for Ra'am and for the opposition.",
    view: "Side of the government", coalition: "Coalition parties", raam: "Ra'am", jl: "Joint List", opposition: "Opposition parties", none: "Parties outside the Knesset",
    lead: "{0} came first, with {1}", tie: "No side came first", under: "Under 50%", between: "50–70%", over: "Over 70%",
    note: "Each circle is a town, sized by its valid votes and colored by the side with the most votes there; a deeper shade is a larger share. Ra'am supports the government from outside it. B'Yachad counts with the coalition, because eleven of the twelve members it elected now sit there.",
    families: "2022 votes are grouped by where each party's successor stands today. No one voted for this coalition in 2022.",
    moves: "The 30 largest towns: the coalition parties' share, 2022 to 2026", movesNote: "Shares of valid votes in each town, for the same party families. This is a net change and does not show who switched.", change: "Change", points: "{0} points",
    ready: "The 2026 town results add up to the certified national result.", failed: "The 2026 town results could not be loaded, so this is 2022.", unavailable: "The 2026 town results could not be loaded.", colors: "Side with the most votes", here: "Votes here by side",
    sides: "Where each side's voters live", sidesScale: "Circles are sized by votes for that side, on one scale across all four maps.", sidesNote: "Double-envelope votes, mostly soldiers', have no town and are not shown. More people voted in 2026, so a side can gain votes and still lose share.", votesChange: "Change in votes", gained: "Solid: gained votes", lost: "Hollow: lost votes", most: "Most votes", largest: "Largest changes",
  },
  he: {
    intro: "איך הצביע כל יישוב ב-2026 וב-2022: למפלגות הקואליציה, לרע\"ם ולאופוזיציה.",
    view: "הצד מול הממשלה", coalition: "מפלגות הקואליציה", raam: "רע\"ם", jl: "הרשימה המשותפת", opposition: "מפלגות האופוזיציה", none: "מפלגות מחוץ לכנסת",
    lead: "ראשונות: {0}, {1}", tie: "אין צד מוביל", under: "פחות מ-50%", between: "50%–70%", over: "יותר מ-70%",
    note: "כל עיגול הוא יישוב: שטחו לפי מספר הקולות הכשרים וצבעו לפי הצד שקיבל בו הכי הרבה קולות; גוון עמוק יותר מציין חלק גדול יותר. רע\"ם תומכת בממשלה מבחוץ. ביחד נספרת עם הקואליציה, כי אחד עשר מתוך שנים עשר חברי הכנסת שנבחרו ברשימתה יושבים בה כיום.",
    families: "קולות 2022 מקובצים לפי מקומה הנוכחי של המפלגה הממשיכה. איש לא הצביע לקואליציה הזאת ב-2022.",
    moves: "30 היישובים הגדולים: חלקן של מפלגות הקואליציה, 2022 עד 2026", movesNote: "חלק מהקולות הכשרים בכל יישוב, לאותן משפחות מפלגתיות. זהו שינוי נטו, והוא אינו מראה מי עבר ממפלגה למפלגה.", change: "שינוי", points: "{0} נקודות",
    ready: "תוצאות היישובים ל-2026 מסתכמות בתוצאה הארצית שאושרה.", failed: "לא ניתן לטעון את תוצאות היישובים ל-2026, ולכן מוצגות תוצאות 2022.", unavailable: "לא ניתן לטעון את תוצאות היישובים ל-2026.", colors: "הצד שקיבל הכי הרבה קולות", here: "הקולות כאן לפי צד",
    sides: "איפה גרים המצביעים של כל צד", sidesScale: "שטח העיגול לפי מספר הקולות לאותו צד, בקנה מידה אחד לכל ארבע המפות.", sidesNote: "קולות במעטפות כפולות, רובם של חיילים, אינם משויכים ליישוב ואינם מוצגים. ב-2026 הצביעו יותר אנשים, ולכן צד יכול לצבור קולות ובכל זאת לרדת בחלקו.", votesChange: "שינוי במספר הקולות", gained: "מלא: צבר קולות", lost: "חלול: איבד קולות", most: "הכי הרבה קולות", largest: "השינויים הגדולים",
  },
  ar: {
    intro: "كيف صوّتت كل بلدة في 2026 و2022: لأحزاب الائتلاف، وللقائمة العربية الموحدة، وللمعارضة.",
    view: "الموقع من الحكومة", coalition: "أحزاب الائتلاف", raam: "القائمة العربية الموحدة", jl: "القائمة المشتركة", opposition: "أحزاب المعارضة", none: "أحزاب خارج الكنيست",
    lead: "في المقدمة: {0} بنسبة {1}", tie: "لا جهة متقدمة", under: "أقل من 50%", between: "50–70%", over: "أكثر من 70%",
    note: "كل دائرة بلدة، حجمها بعدد الأصوات الصحيحة ولونها لون الجهة التي نالت أكثر الأصوات فيها، واللون الأغمق يعني حصة أكبر. تدعم القائمة العربية الموحدة الحكومة من خارجها. تُحسب بياحد مع الائتلاف لأن أحد عشر من نوابها الاثني عشر المنتخبين يجلسون فيه اليوم.",
    families: "جُمعت أصوات 2022 بحسب موقع الحزب الوريث اليوم. لم يصوّت أحد لهذا الائتلاف في 2022.",
    moves: "أكبر 30 بلدة: حصة أحزاب الائتلاف من 2022 إلى 2026", movesNote: "حصص من الأصوات الصحيحة في كل بلدة للعائلات الحزبية نفسها. هذا تغيّر صافٍ ولا يبيّن من بدّل صوته.", change: "التغيّر", points: "{0} نقطة",
    ready: "مجموع نتائج البلدات لعام 2026 يطابق النتيجة الوطنية المصادق عليها.", failed: "تعذّر تحميل نتائج البلدات لعام 2026، لذا تُعرض نتائج 2022.", unavailable: "تعذّر تحميل نتائج البلدات لعام 2026.", colors: "الجهة الأكثر أصواتاً", here: "الأصوات هنا بحسب الجهة",
    sides: "أين يعيش ناخبو كل جهة", sidesScale: "حجم الدائرة بعدد أصوات تلك الجهة، بمقياس واحد للخرائط الأربع.", sidesNote: "أصوات المغلفات المزدوجة، ومعظمها للجنود، لا ترتبط ببلدة ولا تظهر هنا. صوّت عدد أكبر في 2026، لذا قد تكسب جهة أصواتاً وتخسر من حصتها.", votesChange: "التغيّر في الأصوات", gained: "ممتلئة: كسبت أصواتاً", lost: "مفرغة: خسرت أصواتاً", most: "أكثر الأصوات", largest: "أكبر التغيّرات",
  },
  fa: {
    intro: "هر شهر در ۲۰۲۶ و ۲۰۲۲ چگونه رأی داد: به احزاب ائتلاف، به رعام و به اپوزیسیون.",
    view: "جایگاه نسبت به دولت", coalition: "احزاب ائتلاف", raam: "رعام", jl: "فهرست مشترک", opposition: "احزاب اپوزیسیون", none: "احزاب بیرون از کنست",
    lead: "پیشتاز: {0} با {1}", tie: "هیچ طرفی پیشتاز نیست", under: "کمتر از 50%", between: "50–70%", over: "بیش از 70%",
    note: "هر دایره یک شهر است؛ اندازه آن تعداد آرای معتبر و رنگ آن طرفی را نشان می‌دهد که بیشترین رأی را گرفته است؛ رنگ تیره‌تر یعنی سهم بیشتر. رعام از بیرون از دولت حمایت می‌کند. بیاحد با ائتلاف شمرده می‌شود، چون یازده نفر از دوازده نماینده منتخب آن اکنون در ائتلاف‌اند.",
    families: "آرای ۲۰۲۲ بر اساس جایگاه امروز حزب جانشین گروه‌بندی شده است. در ۲۰۲۲ کسی به این ائتلاف رأی نداد.",
    moves: "۳۰ شهر بزرگ: سهم احزاب ائتلاف از ۲۰۲۲ تا ۲۰۲۶", movesNote: "سهم از آرای معتبر هر شهر برای همان خانواده‌های حزبی. این تغییر خالص است و نشان نمی‌دهد چه کسی رأی خود را عوض کرده است.", change: "تغییر", points: "{0} واحد",
    ready: "جمع نتایج شهرها در ۲۰۲۶ با نتیجه ملی تأییدشده برابر است.", failed: "نتایج شهرها در ۲۰۲۶ بارگذاری نشد؛ نتایج ۲۰۲۲ نمایش داده می‌شود.", unavailable: "نتایج شهرها در ۲۰۲۶ بارگذاری نشد.", colors: "طرفی با بیشترین رأی", here: "آرای اینجا بر اساس طرف",
    sides: "رأی‌دهندگان هر طرف کجا زندگی می‌کنند", sidesScale: "اندازه دایره بر اساس آرای همان طرف است، با یک مقیاس برای هر چهار نقشه.", sidesNote: "آرای پاکت دوتایی، بیشتر از سربازان، به شهری تعلق ندارد و نشان داده نمی‌شود. در ۲۰۲۶ افراد بیشتری رأی دادند، پس یک طرف می‌تواند رأی بیشتری بگیرد و سهمش کمتر شود.", votesChange: "تغییر در تعداد آرا", gained: "پُر: رأی بیشتر", lost: "توخالی: رأی کمتر", most: "بیشترین رأی", largest: "بزرگ‌ترین تغییرها",
  },
  de: {
    intro: "Wie jeder Ort 2026 und 2022 gewählt hat: die Parteien der Regierung, Ra'am und die Opposition.",
    view: "Seite zur Regierung", coalition: "Koalitionsparteien", raam: "Ra'am", jl: "Gemeinsame Liste", opposition: "Oppositionsparteien", none: "Parteien außerhalb der Knesset",
    lead: "Vorn: {0} mit {1}", tie: "Keine Seite liegt vorn", under: "Unter 50 %", between: "50–70 %", over: "Über 70 %",
    note: "Jeder Kreis ist ein Ort: Die Größe zeigt die gültigen Stimmen, die Farbe die Seite mit den meisten Stimmen; ein tieferer Ton bedeutet einen größeren Anteil. Ra'am stützt die Regierung von außen. B'Yachad zählt zur Koalition, weil elf der zwölf gewählten Abgeordneten heute dort sitzen.",
    families: "Die Stimmen von 2022 sind danach gruppiert, wo die Nachfolgepartei heute steht. 2022 hat niemand diese Koalition gewählt.",
    moves: "Die 30 größten Orte: Anteil der Koalitionsparteien, 2022 bis 2026", movesNote: "Anteile an den gültigen Stimmen je Ort für dieselben Parteifamilien. Das ist eine Nettoveränderung und zeigt nicht, wer gewechselt hat.", change: "Veränderung", points: "{0} Punkte",
    ready: "Die Ortsergebnisse 2026 ergeben zusammen das amtlich bestätigte Landesergebnis.", failed: "Die Ortsergebnisse 2026 konnten nicht geladen werden, daher ist 2022 zu sehen.", unavailable: "Die Ortsergebnisse 2026 konnten nicht geladen werden.", colors: "Seite mit den meisten Stimmen", here: "Stimmen hier nach Seite",
    sides: "Wo die Wählerinnen und Wähler jeder Seite leben", sidesScale: "Die Kreisgröße zeigt die Stimmen für diese Seite, mit einem Maßstab für alle vier Karten.", sidesNote: "Stimmen in doppelten Umschlägen, meist von Soldaten, gehören zu keinem Ort und fehlen hier. 2026 stimmten mehr Menschen ab, daher kann eine Seite Stimmen gewinnen und dennoch Anteile verlieren.", votesChange: "Veränderung der Stimmen", gained: "Gefüllt: Stimmen gewonnen", lost: "Hohl: Stimmen verloren", most: "Meiste Stimmen", largest: "Größte Veränderungen",
  },
  fr: {
    intro: "Le vote de chaque commune en 2026 et 2022 : pour les partis au gouvernement, pour Ra'am et pour l'opposition.",
    view: "Position face au gouvernement", coalition: "Partis de la coalition", raam: "Ra'am", jl: "Liste unifiée", opposition: "Partis d'opposition", none: "Partis hors de la Knesset",
    lead: "En tête : {0}, avec {1}", tie: "Aucun camp en tête", under: "Moins de 50 %", between: "50–70 %", over: "Plus de 70 %",
    note: "Chaque cercle est une commune : sa taille suit les voix valides, sa couleur le camp qui y a obtenu le plus de voix ; une teinte plus foncée indique une part plus grande. Ra'am soutient le gouvernement de l'extérieur. B'Yachad est compté avec la coalition, car onze de ses douze élus y siègent aujourd'hui.",
    families: "Les voix de 2022 sont regroupées selon la place actuelle du parti successeur. Personne n'a voté pour cette coalition en 2022.",
    moves: "Les 30 plus grandes communes : part des partis de la coalition, de 2022 à 2026", movesNote: "Parts des voix valides dans chaque commune, pour les mêmes familles de partis. C'est une variation nette ; elle ne montre pas qui a changé de vote.", change: "Variation", points: "{0} points",
    ready: "Les résultats locaux de 2026 s'additionnent au résultat national certifié.", failed: "Les résultats locaux de 2026 n'ont pas pu être chargés ; voici 2022.", unavailable: "Les résultats locaux de 2026 n'ont pas pu être chargés.", colors: "Camp ayant obtenu le plus de voix", here: "Voix ici, par camp",
    sides: "Où vivent les électeurs de chaque camp", sidesScale: "La taille des cercles suit les voix de ce camp, à la même échelle sur les quatre cartes.", sidesNote: "Les votes sous double enveloppe, surtout ceux des soldats, n'ont pas de commune et ne figurent pas ici. Plus de gens ont voté en 2026 : un camp peut gagner des voix et perdre en part.", votesChange: "Variation des voix", gained: "Plein : voix gagnées", lost: "Vide : voix perdues", most: "Plus de voix", largest: "Plus fortes variations",
  },
  zh: {
    intro: "各地在2026年和2022年如何投票：执政联盟各党、拉姆党与反对派。",
    view: "与政府的关系", coalition: "执政联盟政党", raam: "拉姆党", jl: "联合名单", opposition: "反对派政党", none: "未进入议会的政党",
    lead: "领先：{0}，{1}", tie: "无一方领先", under: "低于50%", between: "50–70%", over: "超过70%",
    note: "每个圆圈代表一个地方，大小为有效票数，颜色为当地得票最多的一方，颜色越深占比越高。拉姆党在政府之外支持政府。比亚哈德计入执政联盟，因为其当选的十二名议员中有十一名现属联盟。",
    families: "2022年的选票按其后继政党如今的位置归类。2022年并没有人投票给这个联盟。",
    moves: "30个最大的地方：执政联盟政党得票率，2022年至2026年", movesNote: "同一政党谱系在各地有效票中的占比。这是净变化，不能说明谁改投了。", change: "变化", points: "{0}个百分点",
    ready: "2026年各地结果之和与经认证的全国结果一致。", failed: "无法加载2026年各地结果，现显示2022年。", unavailable: "无法加载2026年各地结果。", colors: "得票最多的一方", here: "本地各方得票",
    sides: "各方选民住在哪里", sidesScale: "圆圈大小为该方得票数，四张地图使用同一比例。", sidesNote: "双信封票多为军人投票，不属于任何地方，因此未显示。2026年投票人数更多，所以一方可能票数增加而占比下降。", votesChange: "票数变化", gained: "实心：票数增加", lost: "空心：票数减少", most: "得票最多", largest: "变化最大",
  },
};
export const governmentMapText = (lang: Lang) => copy[lang];
