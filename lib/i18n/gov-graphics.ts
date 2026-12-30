import type { Lang } from "./index";

/**
 * Words on the government infographics (components/gov-graphics). Numbers and dates arrive formatted for the edition.
 * Dates and disputes are keyed by their ids in data/government-in-office.json and data/tension-map.json; English date
 * titles come from the data file itself. Hebrew written fresh, not translated.
 */
export type GovGraphicsText = {
  roles: Record<"coalition" | "support" | "abstained" | "opposition", string>;
  seats: string;
  /** The seats figure's heading, by what the numbers add up to (houseState). */
  house: { majority: (c: string, m: string) => string; withSupport: (c: string, s: string, names: string, m: string) => string; short: (c: string, m: string) => string };
  /** What a square stands for, under the heading. */
  houseNote: string;
  /** The 61 line, explained in the key where it falls. */
  houseLine: { title: (m: string) => string; note: string };
  tensions: {
    title: string;
    rows: Record<string, { title: string; a?: string; b?: string; count?: string }>;
    outside: string; none: string; dispute: string;
    /** What the coalition agreements say on a dispute, by its id, with the main agreement's clause. */
    signedLabel: string; signed: Record<string, { state: "open" | "partly" | "settled"; text: string }>; states: Record<"open" | "partly" | "settled", string>; clause: (n: string) => string; /** The same for a clause in the UTJ agreement. */ clauseUtj: (n: string) => string; /** How the clauses were read. */ machine: string; note: string; via: (party: string, list: string) => string;
  };
  link: {
    title: (days: string) => string; passed: string;
    committee: string; blocked: string; open: string; bill: string;
    from: (a: string, b: string) => string;
    slider: string; due: string; left: (n: number, f: string) => string; none: string;
    ends: (d: string) => string; today: string; note: string;
    /** UTJ's last penalty step: free of its duty to vote for the budget if the law still has not passed by then. */
    released: string; since: (d: string) => string; releasedToo: string;
  };
  dates: {
    title: string; days: (n: number, f: string) => string; today: string; about: string;
    basis: Record<"law" | "agreement" | "reported", string>;
    state: Record<"done" | "missed" | "passed", string>;
    past: string; titles: Record<string, string>;
  };
  leaves: { title: string; allShort: (m: string) => string; today: string; without: (name: string) => string; short: (n: number, f: string) => string; enough: string; try: string; note: (rebels: string) => string };
  sources: string;
};

const en: GovGraphicsText = {
  roles: { coalition: "In the coalition", support: "Outside support", abstained: "Abstained", opposition: "Opposition" },
  seats: "seats",
  house: {
    majority: (c, m) => `The coalition holds ${c} seats, past the ${m} it needs for a majority`,
    withSupport: (c, s, names, m) => `The coalition holds ${c} seats. Only with the ${s} of ${names} does it pass ${m}`,
    short: (c, m) => `The coalition holds ${c} seats, short of ${m} even with outside support`,
  },
  houseNote: "Each square is one member of the Knesset.",
  houseLine: { title: (m) => `${m} makes a majority.`, note: "The first square below the line is the 61st." },
  tensions: {
    title: "Where the partners pull apart",
    rows: {
      draft: { title: "The draft for Haredi men", a: "Exempt Torah students", b: "Campaigned to draft everyone" },
      raam: { title: "Ra'am in the government", a: "For an Arab party in government", b: "Campaigned against it" },
      religion: { title: "Marriage and conversion", a: "Keep them Orthodox-run", b: "Campaigned for civil marriage" },
      "west-bank": { title: "The occupied West Bank", a: "Expand settlements or annex land", b: "Separate from the Palestinians" },
      rebels: { title: "Members who voted against the government", count: "Members voting no on December 10" },
    },
    outside: "Outside support", none: "No clear position on record", dispute: "Dispute",
    signedLabel: "What they signed", states: { open: "still open", partly: "partly settled", settled: "settled for now" }, clauseUtj: (n) => `UTJ agreement, clause ${n}`, machine: "We read the Hebrew agreements in machine translation.", clause: (n) => `Main agreement, clause ${n}`,
    signed: { draft: { state: "partly", text: "A Basic Law on service within 90 days. The exemption age, study hours and penalties are left open." }, religion: { state: "settled", text: "Nothing changes without written consent from both Yashar! and UTJ." }, "west-bank": { state: "partly", text: "Settlement centers on blocs and security zones. It does not mention a Palestinian state or annexation." }, raam: { state: "open", text: "A new partner needs the consent of every faction that formed the government." } },
    note: "Sides come from what each party said in the campaign. The coalition agreements may bind it to something else.",
    via: (p, l) => `${p} is marked by the answers of ${l}, the list it ran on, on the draft and the West Bank.`,
  },
  link: {
    title: (d) => `The service law can use up the budget's last ${d} days`,
    passed: "The service law has passed, so the final budget votes can go ahead",
    committee: "A committee drafts the service law", blocked: "Final budget votes blocked", open: "Final budget votes allowed", bill: "The draft bill, first to last vote",
    from: (a, b) => `${a} to ${b}`,
    slider: "If Basic Law: Service passes on", due: "the agreed deadline",
    left: (n, f) => (n === 1 ? "1 day left to pass the budget" : `${f} days left to pass the budget`), none: "No days left to pass the budget",
    ends: (d) => `${d}: with no budget, the Knesset dissolves`, today: "Today",
    note: "The coalition agreement bars the budget's second and third votes until the Basic Law passes. The law sets the budget deadline. Move the slider to see what a delay costs; it is not a forecast.",
    released: "If the law is still not passed, UTJ need not back the budget", since: (d) => `from ${d}`, releasedToo: "UTJ no longer has to vote for it",
  },
  dates: {
    title: "Days left on each deadline", days: (n, f) => (n === 1 ? "1 day" : `${f} days`), today: "Today", about: "about",
    basis: { law: "Set by law", agreement: "Coalition agreement", reported: "Press reports" },
    state: { done: "Done", missed: "Missed", passed: "Date passed, not yet checked" },
    past: "Already due", titles: {},
  },
  leaves: {
    title: "What is left if one partner leaves", allShort: (m) => `If any one partner leaves, the government falls below ${m} seats`,
    today: "Today", without: (p) => `Without ${p.replace(/^The /, "the ")}`, short: (n, f) => `${f} short`, enough: "a majority", try: "Try it in the Coalition Builder",
    note: (r) => `Whole parties only, as arithmetic and not a forecast. Falling below 61 does not end the government by itself: most votes need only more for than against. On December 10, ${r} members of coalition parties voted no.`,
  },
  sources: "Sources",
};

const he: GovGraphicsText = {
  roles: { coalition: "בקואליציה", support: "תמיכה מבחוץ", abstained: "נמנעו", opposition: "אופוזיציה" },
  seats: "מנדטים",
  house: {
    majority: (c, m) => `לקואליציה ${c} מנדטים, יותר מ־${m} הדרושים לרוב`,
    withSupport: (c, s, names, m) => `לקואליציה ${c} מנדטים. רק עם ${s} המנדטים של ${names} היא עוברת את ${m}`,
    short: (c, m) => `לקואליציה ${c} מנדטים, פחות מ־${m} גם עם התמיכה מבחוץ`,
  },
  houseNote: "כל ריבוע הוא חבר כנסת אחד.",
  houseLine: { title: (m) => `${m} הם רוב.`, note: "הריבוע הראשון מתחת לקו הוא ה־61." },
  tensions: {
    title: "על מה השותפות חלוקות",
    rows: {
      draft: { title: "גיוס חרדים", a: "פטור ללומדי תורה", b: "הבטיחו בבחירות גיוס לכולם" },
      raam: { title: "רע\"ם בממשלה", a: "בעד מפלגה ערבית בממשלה", b: "התנגדו לכך בבחירות" },
      religion: { title: "נישואים וגיור", a: "להשאיר בידי הרבנות", b: "הבטיחו בבחירות נישואים אזרחיים" },
      "west-bank": { title: "הגדה המערבית הכבושה", a: "הרחבת התנחלויות או סיפוח", b: "היפרדות מהפלסטינים" },
      rebels: { title: "חברי כנסת שהצביעו נגד הממשלה", count: "מספר המצביעים נגד ב־10 בדצמבר" },
    },
    outside: "תמיכה מבחוץ", none: "אין עמדה ברורה", dispute: "מחלוקת",
    signedLabel: "על מה חתמו", states: { open: "עדיין פתוח", partly: "הוסדר בחלקו", settled: "הוסדר לעת עתה" }, clauseUtj: (n) => `ההסכם עם יהדות התורה, סעיף ${n}`, machine: "קראנו את ההסכמים בתרגום מכונה.", clause: (n) => `ההסכם הראשי, סעיף ${n}`,
    signed: { draft: { state: "partly", text: "חוק־יסוד: השירות בתוך 90 יום. גיל הפטור, שעות הלימוד והסנקציות נשארו פתוחים." }, religion: { state: "settled", text: "שום שינוי בלי הסכמה בכתב של ישר! ושל יהדות התורה." }, "west-bank": { state: "partly", text: "ההתיישבות תתמקד בגושים ובאזורי ביטחון. מדינה פלסטינית וסיפוח אינם מוזכרים." }, raam: { state: "open", text: "צירוף שותפה חדשה דורש הסכמה של כל הסיעות שהקימו את הממשלה." } },
    note: "העמדות לפי מה שכל מפלגה אמרה בבחירות. ייתכן שההסכמים הקואליציוניים מחייבים אותה למשהו אחר.",
    via: (p, l) => `בגיוס ובגדה המערבית ${p} מסומנת לפי התשובות של ${l}, הרשימה שבה רצה.`,
  },
  link: {
    title: (d) => `חוק השירות עלול לבלוע את ${d} הימים האחרונים של התקציב`,
    passed: "חוק השירות עבר, ואפשר לקיים את ההצבעות הסופיות על התקציב",
    committee: "ועדה מנסחת את חוק השירות", blocked: "ההצבעות הסופיות על התקציב חסומות", open: "אפשר להצביע סופית על התקציב", bill: "חוק הגיוס, מההצבעה הראשונה לאחרונה",
    from: (a, b) => `מ־${a} עד ${b}`,
    slider: "אם חוק־יסוד: השירות יעבור ב־", due: "המועד שבהסכם",
    left: (n, f) => (n === 1 ? "נשאר יום אחד להעביר את התקציב" : n === 2 ? "נשארו יומיים להעביר את התקציב" : `נשארו ${f} ימים להעביר את התקציב`), none: "לא נשארו ימים להעביר את התקציב",
    ends: (d) => `${d}: בלי תקציב, הכנסת מתפזרת`, today: "היום",
    note: "ההסכם הקואליציוני אוסר להצביע על התקציב בקריאה שנייה ושלישית עד שחוק־היסוד יעבור. המועד האחרון לתקציב קבוע בחוק. הזיזו את הסמן כדי לראות מה עולה כל עיכוב. זו אינה תחזית.",
    released: "אם החוק עוד לא עבר, יהדות התורה פטורה מתמיכה בתקציב", since: (d) => `מ־${d}`, releasedToo: "ויהדות התורה כבר לא חייבת לתמוך בו",
  },
  dates: {
    title: "כמה ימים נשארו לכל מועד", days: (n, f) => (n === 1 ? "יום אחד" : n === 2 ? "יומיים" : n <= 10 ? `${f} ימים` : `${f} יום`), today: "היום", about: "בערך",
    basis: { law: "קבוע בחוק", agreement: "הסכם קואליציוני", reported: "דיווחים בתקשורת" },
    state: { done: "בוצע", missed: "המועד הוחמץ", passed: "המועד עבר, טרם נבדק" },
    past: "מועדים שחלפו",
    titles: { inquiry: "אושרה ועדת חקירה ממלכתית ל־7 באוקטובר", framework: "הממשלה אישרה את מתווה הגיוס", "utj-second": "ההסכם השני עם יהדות התורה", "settlement-admin": "ביטול מינהלת ההתיישבות", raam: "המועד שרע\"ם הציבה, לפי הדיווחים", "crime-plan": "תוכנית למאבק בפשיעה בחברה הערבית", committee: "ועדת שקדי מגישה את המלצותיה", "budget-submit": "הגשת התקציב לכנסת", "service-law": "חוק־יסוד: השירות", "draft-bill": "חוק הגיוס בקריאה ראשונה", budget: "היום האחרון להעביר את התקציב" },
  },
  leaves: {
    title: "מה נשאר אם שותפה אחת עוזבת", allShort: (m) => `אם שותפה אחת עוזבת, לממשלה יש פחות מ־${m} מנדטים`,
    today: "היום", without: (p) => `בלי ${p}`, short: (n, f) => (n === 1 ? "חסר מנדט אחד" : `חסרים ${f}`), enough: "רוב", try: "לנסות במרכיבים קואליציה",
    note: (r) => `החישוב לפי מפלגות שלמות ואינו תחזית. ירידה אל מתחת ל־61 אינה מפילה לבדה את הממשלה: ברוב ההצבעות די ביותר תומכים ממתנגדים. ב־10 בדצמבר הצביעו נגד הממשלה ${r} חברי כנסת ממפלגות הקואליציה.`,
  },
  sources: "מקורות",
};

const ar: GovGraphicsText = {
  roles: { coalition: "في الائتلاف", support: "دعم من الخارج", abstained: "امتنعوا", opposition: "المعارضة" },
  seats: "مقعدًا",
  house: {
    majority: (c, m) => `للائتلاف ${c} مقعدًا، أكثر من ${m} اللازمة للأغلبية`,
    withSupport: (c, s, names, m) => `للائتلاف ${c} مقعدًا، ولا يتجاوز ${m} إلا بمقاعد ${names} وعددها ${s}`,
    short: (c, m) => `للائتلاف ${c} مقعدًا، أقل من ${m} حتى مع الدعم من الخارج`,
  },
  houseNote: "كل مربع عضو كنيست واحد.",
  houseLine: { title: (m) => `${m} مقعدًا تصنع الأغلبية.`, note: "المربع الأول تحت الخط هو الحادي والستون." },
  tensions: {
    title: "أين يختلف الشركاء",
    rows: {
      draft: { title: "تجنيد الحريديم", a: "إعفاء طلاب التوراة", b: "وعدوا في الحملة بتجنيد الجميع" },
      raam: { title: "القائمة الموحدة في الحكومة", a: "مع مشاركة حزب عربي في الحكومة", b: "عارضوا ذلك في الحملة" },
      religion: { title: "الزواج واعتناق اليهودية", a: "إبقاؤهما بيد المؤسسة الأرثوذكسية", b: "وعدوا في الحملة بالزواج المدني" },
      "west-bank": { title: "الضفة الغربية المحتلة", a: "توسيع المستوطنات أو ضم أراضٍ", b: "الانفصال عن الفلسطينيين" },
      rebels: { title: "أعضاء صوّتوا ضد الحكومة", count: "عدد المصوّتين ضدها في 10 ديسمبر" },
    },
    outside: "دعم من الخارج", none: "لا موقف واضح", dispute: "الخلاف",
    signedLabel: "ما وقّعوا عليه", states: { open: "ما زال مفتوحًا", partly: "حُسم جزئيًا", settled: "محسوم حاليًا" }, clauseUtj: (n) => `اتفاق يهدوت هتوراه، البند ${n}`, machine: "قرأنا الاتفاقات العبرية بترجمة آلية.", clause: (n) => `الاتفاق الرئيسي، البند ${n}`,
    signed: { draft: { state: "partly", text: "قانون أساس للخدمة خلال 90 يومًا. بقي سن الإعفاء وساعات الدراسة والعقوبات دون تحديد." }, religion: { state: "settled", text: "لا تغيير دون موافقة خطية من يشار! ويهدوت هتوراه معًا." }, "west-bank": { state: "partly", text: "يتركز الاستيطان في الكتل ومناطق الأمن. لا ذكر لدولة فلسطينية أو للضم." }, raam: { state: "open", text: "ضم شريك جديد يتطلب موافقة كل الكتل التي شكّلت الحكومة." } },
    note: "المواقف بحسب ما قاله كل حزب في الحملة الانتخابية. قد تلزمه اتفاقات الائتلاف بغير ذلك.",
    via: (p, l) => `في التجنيد والضفة الغربية وُضعت علامة ${p} بحسب إجابات ${l}، القائمة التي خاض الانتخابات ضمنها.`,
  },
  link: {
    title: (d) => `قد يستهلك قانون الخدمة آخر ${d} يومًا من مهلة الميزانية`,
    passed: "أُقر قانون الخدمة، ويمكن إجراء التصويت النهائي على الميزانية",
    committee: "لجنة تصوغ قانون الخدمة", blocked: "التصويت النهائي على الميزانية محظور", open: "التصويت النهائي على الميزانية متاح", bill: "قانون التجنيد، من التصويت الأول إلى الأخير",
    from: (a, b) => `من ${a} إلى ${b}`,
    slider: "إذا أُقر قانون الأساس: الخدمة في", due: "الموعد المتفق عليه",
    left: (_n, f) => `الأيام المتبقية لإقرار الميزانية: ${f}`, none: "لم يبقَ وقت لإقرار الميزانية",
    ends: (d) => `${d}: من دون ميزانية يُحل الكنيست`, today: "اليوم",
    note: "يمنع اتفاق الائتلاف التصويت على الميزانية بالقراءتين الثانية والثالثة حتى يُقر قانون الأساس. أما موعد الميزانية الأخير فيحدده القانون. حرّكوا المؤشر لرؤية كلفة التأخير. هذا ليس توقعًا.",
    released: "إذا لم يُقر القانون بعد، لا تُلزم يهدوت هتوراه بدعم الميزانية", since: (d) => `من ${d}`, releasedToo: "ولم تعد يهدوت هتوراه ملزمة بالتصويت لها",
  },
  dates: {
    title: "الأيام المتبقية لكل موعد", days: (n, f) => (n === 1 ? "يوم واحد" : n === 2 ? "يومان" : n % 100 >= 3 && n % 100 <= 10 ? `${f} أيام` : n % 100 >= 11 ? `${f} يومًا` : `${f} يوم`), today: "اليوم", about: "نحو",
    basis: { law: "يحدده القانون", agreement: "اتفاق ائتلافي", reported: "تقارير صحفية" },
    state: { done: "أُنجز", missed: "فات الموعد", passed: "انقضى الموعد ولم يُتحقق بعد" },
    past: "مواعيد انقضت",
    titles: { inquiry: "إقرار لجنة تحقيق رسمية في 7 أكتوبر", framework: "الحكومة تقر إطار التجنيد", "utj-second": "الاتفاق الثاني مع يهدوت هتوراه", "settlement-admin": "إلغاء إدارة الاستيطان", raam: "مهلة القائمة الموحدة، بحسب التقارير", "crime-plan": "خطة مكافحة الجريمة في المجتمع العربي", committee: "لجنة شكيدي تقدم توصياتها", "budget-submit": "تقديم الميزانية إلى الكنيست", "service-law": "قانون الأساس: الخدمة", "draft-bill": "التصويت الأول على قانون التجنيد", budget: "آخر يوم لإقرار الميزانية" },
  },
  leaves: {
    title: "ما يبقى إذا انسحب شريك واحد", allShort: (m) => `إذا انسحب أي شريك، تهبط الحكومة إلى ما دون ${m} مقعدًا`,
    today: "اليوم", without: (p) => `بدون ${p.replace(/الديمقراطيون$/, "الديمقراطيين")}`, short: (n, f) => `ينقصها ${f}`, enough: "أغلبية", try: "جرّبوه في أداة تشكيل الائتلاف",
    note: (r) => `الحساب بحسب أحزاب كاملة، وليس توقعًا. الهبوط دون 61 لا يُسقط الحكومة وحده، ففي معظم التصويتات يكفي أن يزيد المؤيدون على المعارضين. في 10 ديسمبر بلغ عدد أعضاء أحزاب الائتلاف الذين صوّتوا ضد الحكومة ${r}.`,
  },
  sources: "المصادر",
};

const fa: GovGraphicsText = {
  roles: { coalition: "در ائتلاف", support: "حمایت از بیرون", abstained: "ممتنع", opposition: "اپوزیسیون" },
  seats: "کرسی",
  house: {
    majority: (c, m) => `ائتلاف ${c} کرسی دارد، بیش از ${m} کرسی لازم برای اکثریت`,
    withSupport: (c, s, names, m) => `ائتلاف ${c} کرسی دارد و فقط با ${s} کرسی ${names} از ${m} می‌گذرد`,
    short: (c, m) => `ائتلاف ${c} کرسی دارد و حتی با حمایت از بیرون به ${m} نمی‌رسد`,
  },
  houseNote: "هر مربع یک نمایندهٔ کنست است.",
  houseLine: { title: (m) => `${m} کرسی اکثریت است.`, note: "نخستین مربع زیر خط، شصت‌ویکمین است." },
  tensions: {
    title: "شریکان بر سر چه اختلاف دارند",
    rows: {
      draft: { title: "سربازی مردان حریدی", a: "معافیت طلاب تورات", b: "در کارزار وعدهٔ سربازی همگانی دادند" },
      raam: { title: "رعام در دولت", a: "موافق حضور یک حزب عرب در دولت", b: "در کارزار با آن مخالفت کردند" },
      religion: { title: "ازدواج و گرویدن به یهودیت", a: "در دست نهاد ارتدوکس بماند", b: "در کارزار وعدهٔ ازدواج مدنی دادند" },
      "west-bank": { title: "کرانهٔ باختری اشغالی", a: "گسترش شهرک‌ها یا الحاق زمین", b: "جدایی از فلسطینیان" },
      rebels: { title: "نمایندگانی که به دولت رأی مخالف دادند", count: "شمار رأی‌های مخالف در 10 دسامبر" },
    },
    outside: "حمایت از بیرون", none: "موضع روشنی ثبت نشده", dispute: "اختلاف",
    signedLabel: "آنچه امضا کردند", states: { open: "هنوز باز", partly: "تا حدی حل‌شده", settled: "فعلاً حل‌شده" }, clauseUtj: (n) => `توافق یهودیت متحد تورات، بند ${n}`, machine: "متن عبری توافق‌ها را با ترجمهٔ ماشینی خوانده‌ایم.", clause: (n) => `توافق اصلی، بند ${n}`,
    signed: { draft: { state: "partly", text: "قانون پایهٔ خدمت ظرف 90 روز. سن معافیت، ساعت‌های تحصیل و مجازات‌ها نامشخص مانده است." }, religion: { state: "settled", text: "هیچ تغییری بدون رضایت کتبی یاشار! و یهودیت متحد تورات انجام نمی‌شود." }, "west-bank": { state: "partly", text: "شهرک‌سازی بر بلوک‌ها و مناطق امنیتی متمرکز است. از کشور فلسطینی یا الحاق سخنی نیست." }, raam: { state: "open", text: "پیوستن شریک تازه به رضایت همهٔ فراکسیون‌های تشکیل‌دهندهٔ دولت نیاز دارد." } },
    note: "مواضع بر پایهٔ گفته‌های هر حزب در کارزار انتخاباتی است. توافق‌های ائتلافی ممکن است آن را به چیز دیگری متعهد کند.",
    via: (p, l) => `در سربازی و کرانهٔ باختری، ${p} بر پایهٔ پاسخ‌های ${l}، فهرستی که با آن نامزد شد، نشان داده شده است.`,
  },
  link: {
    title: (d) => `قانون خدمت می‌تواند ${d} روز پایانی مهلت بودجه را بگیرد`,
    passed: "قانون خدمت تصویب شده و رأی‌گیری نهایی بودجه ممکن است",
    committee: "کمیته‌ای قانون خدمت را می‌نویسد", blocked: "رأی‌گیری نهایی بودجه ممنوع", open: "رأی‌گیری نهایی بودجه مجاز", bill: "لایحهٔ سربازی، از رأی نخست تا آخر",
    from: (a, b) => `از ${a} تا ${b}`,
    slider: "اگر قانون پایه: خدمت تصویب شود در", due: "موعد توافق‌شده",
    left: (_n, f) => `${f} روز برای تصویب بودجه می‌ماند`, none: "روزی برای تصویب بودجه نمی‌ماند",
    ends: (d) => `${d}: بدون بودجه، کنست منحل می‌شود`, today: "امروز",
    note: "توافق ائتلافی رأی‌گیری دوم و سوم بودجه را تا تصویب قانون پایه منع می‌کند. مهلت بودجه را قانون تعیین کرده است. نشانگر را جابه‌جا کنید تا هزینهٔ تأخیر را ببینید. این پیش‌بینی نیست.",
    released: "اگر قانون هنوز تصویب نشده باشد، یهودیت متحد تورات ملزم به حمایت از بودجه نیست", since: (d) => `از ${d}`, releasedToo: "و یهودیت متحد تورات دیگر ملزم به رأی دادن به آن نیست",
  },
  dates: {
    title: "روزهای مانده تا هر موعد", days: (_n, f) => `${f} روز`, today: "امروز", about: "حدود",
    basis: { law: "تعیین‌شده در قانون", agreement: "توافق ائتلافی", reported: "گزارش رسانه‌ها" },
    state: { done: "انجام شد", missed: "از دست رفت", passed: "موعد گذشته، هنوز بررسی نشده" },
    past: "موعدهای گذشته",
    titles: { inquiry: "تصویب کمیسیون رسمی تحقیق دربارهٔ 7 اکتبر", framework: "کابینه چارچوب سربازی را تصویب کرد", "utj-second": "توافق دوم با یهودیت متحد تورات", "settlement-admin": "لغو ادارهٔ شهرک‌سازی", raam: "مهلت رعام، به گزارش رسانه‌ها", "crime-plan": "برنامهٔ مقابله با جرم در جامعهٔ عرب", committee: "گزارش کمیتهٔ شکدی", "budget-submit": "ارائهٔ بودجه به کنست", "service-law": "قانون پایه: خدمت", "draft-bill": "نخستین رأی‌گیری لایحهٔ سربازی", budget: "آخرین روز تصویب بودجه" },
  },
  leaves: {
    title: "اگر یک شریک برود چه می‌ماند", allShort: (m) => `با رفتن هر یک از شریکان، دولت کمتر از ${m} کرسی خواهد داشت`,
    today: "امروز", without: (p) => `بدون ${p}`, short: (n, f) => `${f} کرسی کم`, enough: "اکثریت", try: "در ائتلاف‌ساز امتحان کنید",
    note: (r) => `محاسبه بر پایهٔ حزب‌های کامل است و پیش‌بینی نیست. کمتر شدن از 61 به‌تنهایی دولت را پایان نمی‌دهد؛ در بیشتر رأی‌گیری‌ها کافی است موافقان بیش از مخالفان باشند. در 10 دسامبر، ${r} نماینده از حزب‌های ائتلاف به دولت رأی منفی دادند.`,
  },
  sources: "منابع",
};

const de: GovGraphicsText = {
  roles: { coalition: "In der Koalition", support: "Unterstützung von außen", abstained: "Enthalten", opposition: "Opposition" },
  seats: "Sitze",
  house: {
    majority: (c, m) => `Die Koalition hat ${c} Sitze, mehr als die ${m} für eine Mehrheit`,
    withSupport: (c, s, names, m) => `Die Koalition hat ${c} Sitze. Erst mit den ${s} von ${names} kommt sie über ${m}`,
    short: (c, m) => `Die Koalition hat ${c} Sitze, selbst mit Unterstützung von außen weniger als ${m}`,
  },
  houseNote: "Jedes Quadrat ist ein Mitglied der Knesset.",
  houseLine: { title: (m) => `${m} Sitze sind die Mehrheit.`, note: "Das erste Quadrat unter der Linie ist das 61." },
  tensions: {
    title: "Wo die Partner auseinandergehen",
    rows: {
      draft: { title: "Wehrpflicht für Haredim", a: "Torastudenten befreien", b: "Warben für Wehrpflicht für alle" },
      raam: { title: "Ra'am in der Regierung", a: "Für eine arabische Partei in der Regierung", b: "Waren im Wahlkampf dagegen" },
      religion: { title: "Ehe und Konversion", a: "In orthodoxer Hand lassen", b: "Warben für die Zivilehe" },
      "west-bank": { title: "Das besetzte Westjordanland", a: "Siedlungen ausbauen oder annektieren", b: "Trennung von den Palästinensern" },
      rebels: { title: "Abgeordnete, die gegen die Regierung stimmten", count: "Neinstimmen am 10. Dezember" },
    },
    outside: "Unterstützung von außen", none: "Keine klare Position", dispute: "Streitpunkt",
    signedLabel: "Was sie unterschrieben", states: { open: "noch offen", partly: "teils geregelt", settled: "vorerst geregelt" }, clauseUtj: (n) => `UTJ-Vertrag, Klausel ${n}`, machine: "Wir haben die hebräischen Verträge in maschineller Übersetzung gelesen.", clause: (n) => `Hauptvertrag, Klausel ${n}`,
    signed: { draft: { state: "partly", text: "Ein Grundgesetz zum Dienst binnen 90 Tagen. Befreiungsalter, Lernstunden und Sanktionen bleiben offen." }, religion: { state: "settled", text: "Keine Änderung ohne schriftliche Zustimmung von Yashar! und UTJ." }, "west-bank": { state: "partly", text: "Siedlungsbau vor allem in Blöcken und Sicherheitszonen. Ein palästinensischer Staat oder eine Annexion kommt nicht vor." }, raam: { state: "open", text: "Ein neuer Partner braucht die Zustimmung aller Fraktionen, die die Regierung gebildet haben." } },
    note: "Die Seiten folgen den Aussagen im Wahlkampf. Die Koalitionsverträge können eine Partei auf anderes festlegen.",
    via: (p, l) => `Bei Wehrpflicht und Westjordanland gelten für ${p} die Antworten von ${l}, der Liste, auf der sie antrat.`,
  },
  link: {
    title: (d) => `Das Dienstgesetz kann die letzten ${d} Tage für den Haushalt aufbrauchen`,
    passed: "Das Dienstgesetz ist verabschiedet, die Schlussabstimmungen zum Haushalt sind möglich",
    committee: "Ein Ausschuss entwirft das Dienstgesetz", blocked: "Schlussabstimmungen zum Haushalt gesperrt", open: "Schlussabstimmungen zum Haushalt möglich", bill: "Wehrpflichtgesetz, erste bis letzte Abstimmung",
    from: (a, b) => `${a} bis ${b}`,
    slider: "Wenn das Grundgesetz: Dienst verabschiedet wird am", due: "vereinbarte Frist",
    left: (n, f) => (n === 1 ? "Noch 1 Tag für den Haushalt" : `Noch ${f} Tage für den Haushalt`), none: "Keine Zeit mehr für den Haushalt",
    ends: (d) => `${d}: Ohne Haushalt löst sich die Knesset auf`, today: "Heute",
    note: "Der Koalitionsvertrag sperrt die zweite und dritte Haushaltsabstimmung, bis das Grundgesetz verabschiedet ist. Die Haushaltsfrist setzt das Gesetz. Der Regler zeigt, was eine Verzögerung kostet. Er ist keine Prognose.",
    released: "Fehlt das Gesetz noch, muss UTJ den Haushalt nicht mehr stützen", since: (d) => `ab ${d}`, releasedToo: "UTJ muss nicht mehr dafür stimmen",
  },
  dates: {
    title: "Verbleibende Tage bis zu jeder Frist", days: (n, f) => (n === 1 ? "1 Tag" : `${f} Tage`), today: "Heute", about: "etwa",
    basis: { law: "Gesetzliche Frist", agreement: "Koalitionsvertrag", reported: "Medienberichte" },
    state: { done: "Erledigt", missed: "Versäumt", passed: "Frist abgelaufen, noch nicht geprüft" },
    past: "Bereits fällig",
    titles: { inquiry: "Staatliche Untersuchung zum 7. Oktober beschlossen", framework: "Kabinett billigt Rahmen für die Wehrpflicht", "utj-second": "Zweiter Vertrag mit UTJ", "settlement-admin": "Auflösung der Siedlungsverwaltung", raam: "Frist von Ra'am laut Berichten", "crime-plan": "Plan gegen Kriminalität in arabischen Orten", committee: "Bericht des Shkedy-Ausschusses", "budget-submit": "Haushalt muss der Knesset vorliegen", "service-law": "Grundgesetz: Dienst", "draft-bill": "Erste Abstimmung über das Wehrpflichtgesetz", budget: "Letzter Tag für den Haushalt" },
  },
  leaves: {
    title: "Was bleibt, wenn ein Partner geht", allShort: (m) => `Geht ein einziger Partner, fällt die Regierung unter ${m} Sitze`,
    today: "Heute", without: (p) => `Ohne ${p.replace(/^Die /, "die ")}`, short: (n, f) => (n === 1 ? "1 fehlt" : `${f} fehlen`), enough: "Mehrheit", try: "Im Koalitionsrechner ausprobieren",
    note: (r) => `Gerechnet mit ganzen Parteien, keine Prognose. Weniger als 61 Sitze beenden die Regierung nicht von selbst: Für die meisten Abstimmungen genügen mehr Ja- als Nein-Stimmen. Am 10. Dezember stimmten ${r} Mitglieder von Koalitionsparteien mit Nein.`,
  },
  sources: "Quellen",
};

const fr: GovGraphicsText = {
  roles: { coalition: "Dans la coalition", support: "Soutien extérieur", abstained: "Abstention", opposition: "Opposition" },
  seats: "sièges",
  house: {
    majority: (c, m) => `La coalition a ${c} sièges, plus que les ${m} de la majorité`,
    withSupport: (c, s, names, m) => `La coalition a ${c} sièges. Il lui faut les ${s} de ${names} pour dépasser ${m}`,
    short: (c, m) => `La coalition a ${c} sièges, moins de ${m} même avec le soutien extérieur`,
  },
  houseNote: "Chaque carré est un député de la Knesset.",
  houseLine: { title: (m) => `${m} sièges font la majorité.`, note: "Le premier carré sous le trait est le 61e." },
  tensions: {
    title: "Là où les partenaires s'opposent",
    rows: {
      draft: { title: "La conscription des haredim", a: "Exempter les étudiants de la Torah", b: "Ont fait campagne pour la conscription de tous" },
      raam: { title: "Ra'am au gouvernement", a: "Pour un parti arabe au gouvernement", b: "S'y opposaient pendant la campagne" },
      religion: { title: "Mariage et conversion", a: "Les laisser aux autorités orthodoxes", b: "Ont fait campagne pour le mariage civil" },
      "west-bank": { title: "La Cisjordanie occupée", a: "Étendre les colonies ou annexer", b: "Se séparer des Palestiniens" },
      rebels: { title: "Députés ayant voté contre le gouvernement", count: "Votes contre le 10 décembre" },
    },
    outside: "Soutien extérieur", none: "Pas de position claire", dispute: "Désaccord",
    signedLabel: "Ce qu'ils ont signé", states: { open: "encore ouvert", partly: "réglé en partie", settled: "réglé pour l'instant" }, clauseUtj: (n) => `Accord avec UTJ, clause ${n}`, machine: "Nous avons lu les accords en hébreu en traduction automatique.", clause: (n) => `Accord principal, clause ${n}`,
    signed: { draft: { state: "partly", text: "Une Loi fondamentale sur le service sous 90 jours. L'âge d'exemption, les heures d'étude et les sanctions restent ouverts." }, religion: { state: "settled", text: "Aucun changement sans l'accord écrit de Yashar! et de UTJ." }, "west-bank": { state: "partly", text: "La colonisation se concentre sur les blocs et les zones de sécurité. Ni État palestinien ni annexion ne sont mentionnés." }, raam: { state: "open", text: "Tout nouveau partenaire doit avoir l'accord de chaque groupe qui a formé le gouvernement." } },
    note: "Les camps suivent les positions de campagne. Les accords de coalition peuvent engager un parti à autre chose.",
    via: (p, l) => `Sur la conscription et la Cisjordanie, ${p} est classé selon les réponses de ${l}, la liste sur laquelle il s'est présenté.`,
  },
  link: {
    title: (d) => `La loi sur le service peut absorber les ${d} derniers jours du budget`,
    passed: "La loi sur le service est adoptée, les votes finaux du budget sont possibles",
    committee: "Une commission rédige la loi sur le service", blocked: "Votes finaux du budget bloqués", open: "Votes finaux du budget possibles", bill: "La loi de conscription, du premier au dernier vote",
    from: (a, b) => `du ${a} au ${b}`,
    slider: "Si la Loi fondamentale : le service est adoptée le", due: "l'échéance convenue",
    left: (n, f) => (n === 1 ? "Il reste 1 jour pour voter le budget" : `Il reste ${f} jours pour voter le budget`), none: "Il ne reste aucun jour pour voter le budget",
    ends: (d) => `${d} : sans budget, la Knesset est dissoute`, today: "Aujourd'hui",
    note: "L'accord de coalition interdit les deuxième et troisième votes du budget tant que la Loi fondamentale n'est pas adoptée. L'échéance du budget est fixée par la loi. Déplacez le curseur pour voir le coût d'un retard. Ce n'est pas une prévision.",
    released: "Si la loi n'est toujours pas adoptée, UTJ n'a plus à soutenir le budget", since: (d) => `à partir du ${d}`, releasedToo: "UTJ n'est plus tenu de le voter",
  },
  dates: {
    title: "Jours restants avant chaque échéance", days: (n, f) => (n === 1 ? "1 jour" : `${f} jours`), today: "Aujourd'hui", about: "environ",
    basis: { law: "Fixé par la loi", agreement: "Accord de coalition", reported: "Selon la presse" },
    state: { done: "Fait", missed: "Manqué", passed: "Date passée, pas encore vérifiée" },
    past: "Déjà échues",
    titles: { inquiry: "Commission d'enquête d'État sur le 7 octobre approuvée", framework: "Le cabinet approuve le cadre de la conscription", "utj-second": "Deuxième accord avec UTJ", "settlement-admin": "Suppression de l'administration des colonies", raam: "Échéance de Ra'am, selon la presse", "crime-plan": "Plan contre la criminalité dans les localités arabes", committee: "Rapport de la commission Shkedy", "budget-submit": "Dépôt du budget à la Knesset", "service-law": "Loi fondamentale : le service", "draft-bill": "Premier vote sur la loi de conscription", budget: "Dernier jour pour voter le budget" },
  },
  leaves: {
    title: "Ce qui reste si un partenaire s'en va", allShort: (m) => `Si un seul partenaire s'en va, le gouvernement passe sous les ${m} sièges`,
    today: "Aujourd'hui", without: (p) => `Sans ${p.replace(/^Les /, "les ")}`, short: (n, f) => (n === 1 ? "il en manque 1" : `il en manque ${f}`), enough: "majorité", try: "Essayer dans le Simulateur de coalition",
    note: (r) => `Calcul par partis entiers, pas une prévision. Passer sous 61 ne met pas fin à lui seul au gouvernement : pour la plupart des votes, il suffit de plus de pour que de contre. Le 10 décembre, ${r} députés de partis de la coalition ont voté contre.`,
  },
  sources: "Sources",
};

const zh: GovGraphicsText = {
  roles: { coalition: "执政联盟", support: "外部支持", abstained: "弃权", opposition: "反对派" },
  seats: "席",
  house: {
    majority: (c, m) => `执政联盟有 ${c} 席，超过多数所需的 ${m} 席`,
    withSupport: (c, s, names, m) => `执政联盟有 ${c} 席，加上${names}的 ${s} 席才超过 ${m} 席`,
    short: (c, m) => `执政联盟有 ${c} 席，加上外部支持仍不足 ${m} 席`,
  },
  houseNote: "每个方格代表一名议会议员。",
  houseLine: { title: (m) => `${m} 席即为多数。`, note: "线下第一格就是第 61 席。" },
  tensions: {
    title: "执政伙伴的分歧",
    rows: {
      draft: { title: "哈雷迪男子征兵", a: "豁免研习《托拉》的学生", b: "竞选时主张全民服役" },
      raam: { title: "拉阿姆党参与执政", a: "支持阿拉伯政党参与执政", b: "竞选时反对" },
      religion: { title: "婚姻与皈依", a: "继续由正统派管理", b: "竞选时主张民事婚姻" },
      "west-bank": { title: "被占领的约旦河西岸", a: "扩建定居点或吞并土地", b: "与巴勒斯坦人分离" },
      rebels: { title: "投票反对政府的议员", count: "12 月 10 日投反对票的人数" },
    },
    outside: "外部支持", none: "没有明确立场", dispute: "分歧",
    signedLabel: "他们签署的内容", states: { open: "仍未确定", partly: "部分解决", settled: "暂时解决" }, clauseUtj: (n) => `与 UTJ 的协议第 ${n} 条`, machine: "希伯来语协议由我们借助机器翻译阅读。", clause: (n) => `主协议第 ${n} 条`,
    signed: { draft: { state: "partly", text: "90 天内通过《基本法：兵役》。豁免年龄、学习时数和处罚尚未确定。" }, religion: { state: "settled", text: "未经亚沙尔！与 UTJ 双方书面同意，不作任何改变。" }, "west-bank": { state: "partly", text: "定居点以定居点集团和安全区为重点。未提及巴勒斯坦国或吞并。" }, raam: { state: "open", text: "新伙伴加入须经组成政府的每个党团同意。" } },
    note: "立场依据各党竞选期间的表态。联盟协议可能要求其采取不同做法。",
    via: (p, l) => `在征兵和约旦河西岸问题上，${p} 按其参选名单${l}的答复标注。`,
  },
  link: {
    title: (d) => `兵役法可能耗尽预算的最后 ${d} 天`,
    passed: "兵役法已通过，预算可以进行最后表决",
    committee: "委员会起草兵役法", blocked: "预算最后表决受阻", open: "预算可以最后表决", bill: "征兵法案，从首次到最后表决",
    from: (a, b) => `${a}至${b}`,
    slider: "如果《基本法：兵役》通过的日期是", due: "协议约定的期限",
    left: (_n, f) => `还剩 ${f} 天通过预算`, none: "没有时间通过预算",
    ends: (d) => `${d}：若无预算，议会解散`, today: "今天",
    note: "联盟协议规定，在该基本法通过之前，预算不得进行二读和三读表决。预算期限由法律规定。移动滑块可查看延误的代价。这不是预测。",
    released: "若该法仍未通过，UTJ 无须再支持预算", since: (d) => `${d}起`, releasedToo: "UTJ 不再有义务投票支持",
  },
  dates: {
    title: "距各期限的剩余天数", days: (_n, f) => `${f} 天`, today: "今天", about: "约",
    basis: { law: "法律规定", agreement: "联盟协议", reported: "媒体报道" },
    state: { done: "已完成", missed: "已错过", passed: "日期已过，尚未核实" },
    past: "已到期",
    titles: { inquiry: "批准就 10 月 7 日事件成立国家调查委员会", framework: "内阁批准征兵框架", "utj-second": "与 UTJ 的第二份协议", "settlement-admin": "撤销定居点管理机构", raam: "据报道拉阿姆党设定的期限", "crime-plan": "阿拉伯社区犯罪治理计划", committee: "什凯迪委员会提交报告", "budget-submit": "向议会提交预算", "service-law": "《基本法：兵役》", "draft-bill": "征兵法案首次表决", budget: "通过预算的最后一天" },
  },
  leaves: {
    title: "若一个伙伴退出，还剩多少席", allShort: (m) => `任何一个伙伴退出，政府都会低于 ${m} 席`,
    today: "目前", without: (p) => `${p}退出`, short: (n, f) => `差 ${f} 席`, enough: "过半数", try: "在组阁模拟器中试一试",
    note: (r) => `按整个政党计算，并非预测。低于 61 席本身不会使政府倒台：多数表决只需赞成票多于反对票。12 月 10 日，联盟各党共有 ${r} 名议员投了反对票。`,
  },
  sources: "来源",
};

export const GOV_GRAPHICS: Record<Lang, GovGraphicsText> = { en, he, ar, fa, de, fr, zh };
