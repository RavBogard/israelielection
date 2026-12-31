import type { Lang } from "./index";
import type { Cast } from "@/lib/knesset";

/**
 * Words on the members page (/parliament). Numbers and dates arrive formatted for the edition. Votes are keyed by the
 * Knesset's vote id; a vote the refresh job has added and nobody has worded yet shows its official Hebrew title.
 * Hebrew written fresh, not translated.
 */
export type KnessetText = {
  title: string; standfirst: (since: string) => string;
  rest: { title: (needed: string, all: string) => string; none: string; text: string; for: string; against: string; note: string };
  broke: { title: (n: string) => string; none: string; voted: Record<"for" | "against", (party: string) => string>; since: (n: string, of: string) => string; silent: (of: string) => string; note: string };
  table: {
    title: string; lead: string; /** Shown while coalitionSitsOutNoConfidence holds. */ blanks: string; search: string; party: string; all: string; onlyBroke: string; member: string; count: (n: string) => string; empty: string;
    recorded: (n: string, of: string) => string; joined: (d: string) => string; left: string; cast: Record<Cast | "none" | "notYet", string>; brokeKey: string; list: string;
  };
  /** How votes are counted: which ones, what a party's line is, and what a blank means. `votes` is how many the page holds. */
  counted: { title: string; items: (votes: string, since: string) => [string, string, string] };
  gaps: { title: string; items: (detail: string, since: string) => string[] };
  official: string; source: string; checked: (d: string) => string; untitled: string;
  votes: Record<number, string>;
};

const en: KnessetText = {
  title: "How Knesset members vote",
  standfirst: (d) => `All 120 members, the side each one sits on, and how they voted on every whole bill and motion since the government took office on ${d}.`,
  rest: {
    title: (n, all) => `In ${n} of ${all} contested votes, the coalition needed votes from outside it`,
    none: "The coalition's own members have outnumbered the votes against in every contested vote",
    text: "Each pair of bars is one vote. A vote is contested when members voted on both sides.",
    for: "For", against: "Against",
    note: "Counted as if everyone outside the coalition who voted for had stayed out. More coalition members might have turned up in that case.",
  },
  broke: {
    title: (n) => (n === "1" ? "1 member has voted against their own party" : `${n} members have voted against their own party`), none: "No member has voted against their own party",
    voted: { for: (p) => `Voted for when most of ${p} voted against`, against: (p) => `Voted against when most of ${p} voted for` },
    since: (n, of) => `Since then: a vote recorded in ${n} of ${of}, none against the party`,
    silent: (of) => `Since then: no vote recorded in any of ${of}`,
    note: "The record does not say why a member did not vote. It can mean absence, a protest, or an agreement with a member of the other side to both stay out.",
  },
  table: {
    title: "Every member, every vote", lead: "Columns run from the oldest vote to the newest. The numbers match the list below the table.",
    blanks: "Blanks are normal in some columns. The coalition's members cast no votes on the no-confidence motions, which fail unless 61 members back them, and a few votes drew only a handful of members.",
    search: "Find a member", party: "Party", all: "All parties", onlyBroke: "Only members who voted against their party", member: "Member",
    count: (n) => (n === "1" ? "1 member shown" : `${n} members shown`), empty: "No member matches.",
    recorded: (n, of) => `${n} of ${of} votes`, joined: (d) => `Joined ${d}`, left: "Gave up their seats since the government took office",
    cast: { for: "For", against: "Against", abstained: "Abstained", present: "Present, did not vote", none: "No vote recorded", notYet: "Not a member yet" },
    brokeKey: "Against their own party", list: "The votes",
  },
  counted: {
    title: "How votes are counted",
    items: (n, d) => [
      `Every vote on a whole bill or motion since ${d} counts, ${n} so far. Votes on single clauses do not.`,
      "A party's line is the side most of its voting members took, for or against. The Knesset does not publish party positions. A tie, or a single voter, sets no line.",
      `A missing vote is shown as missing, never as an abstention or a vote against the party. Nobody gets a loyalty score, because ${n} votes are too few to judge anyone by.`,
    ],
  },
  gaps: {
    title: "What this record leaves out",
    items: (n, d) => [
      `${n} votes on single clauses and amendments, nearly all of them in two overnight sessions. They are left out here because they would swamp the votes on whole bills.`,
      "Reasons. The Knesset publishes who voted and how, not why someone was missing. Ministers and the prime minister are often away.",
      "Votes by show of hands, where no names are taken.",
      `Votes before ${d}, when the parties were still negotiating.`,
    ],
  },
  official: "The Knesset's own list still puts Yesh Atid, Naftali Bennett and the six members who joined Yashar! under B'Yachad. This page seats them where they sit now, following press reports.",
  source: "Knesset open data", checked: (d) => `Checked ${d}`, untitled: "Official title",
  votes: {
    46858: "Confidence in the government", 46914: "Repeal the law weakening the attorney general (final vote)", 46913: "Public committee on members' pay", 46956: "Repeal the broadcasting law (final vote)",
    46959: "No confidence, by Likud", 46978: "No confidence, by Likud", 46958: "No confidence, by Otzma Yehudit and Religious Zionism", 46960: "Property tax compensation fund (first vote)", 46965: "The Knesset's permanent committees",
    46964: "Committees on children's rights and public petitions", 46967: "No confidence, by Religious Zionism and Otzma Yehudit", 46968: "Move powers to the economy minister (1)", 46969: "Move powers to the economy minister (2)", 46970: "Party seats on the Foreign Affairs and Defense Committee", 46979: "Electing the deputy speakers",
    46976: "The 2027 budget and the middle class (urgent motion)", 46977: "The December 19 security alert and readiness (urgent motion)", 46981: "Property tax compensation fund (second vote)", 46980: "Property tax compensation fund (final vote)",
  },
};

const he: KnessetText = {
  title: "איך מצביעים חברי הכנסת",
  standfirst: (d) => `כל 120 חברי הכנסת, הצד שבו הם יושבים, ומה הצביעו בכל הצבעה על הצעה שלמה מאז קמה הממשלה ב־${d}.`,
  rest: {
    title: (n, all) => `ב־${n} מתוך ${all} הצבעות שנויות במחלוקת, הקואליציה נזקקה לקולות מבחוץ`,
    none: "בכל ההצבעות השנויות במחלוקת היו לקואליציה לבדה יותר קולות מלמתנגדים",
    text: "כל זוג פסים הוא הצבעה אחת. הצבעה נחשבת שנויה במחלוקת כשהיו בה גם תומכים וגם מתנגדים.",
    for: "בעד", against: "נגד",
    note: "החישוב מניח שכל מי שתמך מחוץ לקואליציה לא היה מצביע. ייתכן שבמקרה כזה היו מגיעים יותר חברי קואליציה.",
  },
  broke: {
    title: (n) => `${n} חברי כנסת הצביעו נגד הסיעה שלהם`, none: "אף חבר כנסת לא הצביע נגד סיעתו",
    voted: { for: (p) => `בעד, כשרוב חברי ${p} הצביעו נגד`, against: (p) => `נגד, כשרוב חברי ${p} הצביעו בעד` },
    since: (n, of) => `מאז: הצבעה רשומה ב־${n} מתוך ${of}, אף אחת מהן לא נגד הסיעה`,
    silent: (of) => `מאז: אין הצבעה רשומה באף אחת מ־${of} ההצבעות`,
    note: "הרישום אינו מסביר מדוע חבר כנסת לא הצביע. ייתכן שנעדר, שמחה, או שהתקזז עם חבר כנסת מהצד השני.",
  },
  table: {
    title: "כל חבר כנסת, כל הצבעה", lead: "העמודות מסודרות מההצבעה הישנה לחדשה. המספרים תואמים לרשימה שמתחת לטבלה.",
    blanks: "בחלק מהעמודות ריק הוא דבר רגיל. חברי הקואליציה לא הצביעו על הצעות האי־אמון, שנופלות בלי תמיכה של 61 חברי כנסת, ובכמה הצבעות השתתפו חברי כנסת מעטים בלבד.",
    search: "חיפוש חבר כנסת", party: "סיעה", all: "כל הסיעות", onlyBroke: "רק מי שהצביעו נגד סיעתם", member: "חבר כנסת",
    count: (n) => `מוצגים: ${n}`, empty: "לא נמצאו חברי כנסת.",
    recorded: (n, of) => `${n} מתוך ${of} הצבעות`, joined: (d) => `נכנס לכנסת: ${d}`, left: "התפטרו מהכנסת מאז קמה הממשלה",
    cast: { for: "בעד", against: "נגד", abstained: "נמנע", present: "נוכח ולא הצביע", none: "אין הצבעה רשומה", notYet: "עוד לא כיהן" },
    brokeKey: "נגד הסיעה", list: "ההצבעות",
  },
  counted: {
    title: "איך סופרים כאן",
    items: (n, d) => [
      `נספרת כל הצבעה על הצעה שלמה מאז ${d}, ועד כה ${n}. הצבעות על סעיפים בודדים אינן נספרות.`,
      "קו הסיעה הוא מה שהצביעו רוב חבריה שהצביעו בעד או נגד. הכנסת אינה מפרסמת עמדות של סיעות. בתיקו, או כשהצביע רק חבר אחד, אין קו.",
      `הצבעה חסרה מוצגת כחסרה, ולעולם לא כהימנעות או כהצבעה נגד הסיעה. אין כאן ציוני נאמנות, כי ${n} הצבעות הן מעט מכדי לשפוט לפיהן מישהו.`,
    ],
  },
  gaps: {
    title: "מה חסר כאן",
    items: (n, d) => [
      `${n} הצבעות על סעיפים והסתייגויות, כמעט כולן בשני לילות. הן הושמטו כדי שלא יאפילו על ההצבעות על הצעות שלמות.`,
      "סיבות. הכנסת מפרסמת מי הצביע ומה, לא מדוע מישהו חסר. שרים וראש הממשלה נעדרים לעיתים קרובות.",
      "הצבעות בהרמת יד, שבהן לא נרשמים שמות.",
      `הצבעות שהתקיימו לפני ${d}, כשהמשא ומתן הקואליציוני עוד נמשך.`,
    ],
  },
  official: "ברשימות הכנסת עצמה, יש עתיד, נפתלי בנט וששת חברי הכנסת שהצטרפו לישר! עדיין רשומים בסיעת ביחד. כאן הם מופיעים במקום שבו הם יושבים היום, לפי הדיווחים בתקשורת.",
  source: "המידע הפתוח של הכנסת", checked: (d) => `נבדק ב־${d}`, untitled: "השם הרשמי",
  votes: {
    46858: "אמון בממשלה", 46914: "ביטול חוק היועץ המשפטי לממשלה (קריאה שלישית)", 46913: "ועדה ציבורית לשכר חברי הכנסת", 46956: "ביטול חוק השידורים (קריאה שלישית)",
    46959: "אי־אמון מטעם הליכוד", 46978: "אי־אמון מטעם הליכוד", 46958: "אי־אמון מטעם עוצמה יהודית והציונות הדתית", 46960: "קרן הפיצויים של מס רכוש (קריאה ראשונה)", 46965: "ועדות הכנסת הקבועות",
    46964: "הוועדות לזכויות הילד ולפניות הציבור", 46967: "אי־אמון מטעם הציונות הדתית ועוצמה יהודית", 46968: "העברת סמכויות לשר הכלכלה (1)", 46969: "העברת סמכויות לשר הכלכלה (2)", 46970: "ההרכב הסיעתי של ועדת החוץ והביטחון", 46979: "בחירת סגני יושב ראש הכנסת",
    46976: "תקציב 2027 ומעמד הביניים (הצעה דחופה)", 46977: "ההתרעה הביטחונית מ־19 בדצמבר והמוכנות (הצעה דחופה)", 46981: "קרן הפיצויים של מס רכוש (קריאה שנייה)", 46980: "קרן הפיצויים של מס רכוש (קריאה שלישית)",
  },
};

const ar: KnessetText = {
  title: "كيف يصوّت أعضاء الكنيست",
  standfirst: (d) => `جميع الأعضاء الـ120، والجانب الذي يجلس فيه كل منهم، وكيف صوّتوا على كل مشروع أو اقتراح كامل منذ تولي الحكومة مهامها في ${d}.`,
  rest: {
    title: (n, all) => `في ${n} من أصل ${all} تصويتات خلافية، احتاج الائتلاف إلى أصوات من خارجه`,
    none: "في كل التصويتات الخلافية فاق عدد أعضاء الائتلاف وحدهم عدد المعارضين",
    text: "كل شريطين متجاورين هما تصويت واحد. يُعد التصويت خلافيًا إذا صوّت أعضاء مع وآخرون ضد.",
    for: "مع", against: "ضد",
    note: "يفترض الحساب أن كل من صوّت مع من خارج الائتلاف لم يصوّت. ربما كان سيحضر عندها عدد أكبر من أعضاء الائتلاف.",
  },
  broke: {
    title: (n) => `عدد الأعضاء الذين صوّتوا ضد حزبهم: ${n}`, none: "لم يصوّت أي عضو ضد حزبه",
    voted: { for: (p) => `صوّت مع، بينما صوّت معظم أعضاء ${p} ضد`, against: (p) => `صوّت ضد، بينما صوّت معظم أعضاء ${p} مع` },
    since: (n, of) => `منذ ذلك الحين: صوت مسجّل في ${n} من أصل ${of}، ولا شيء منها ضد الحزب`,
    silent: (of) => `منذ ذلك الحين: لا صوت مسجّل في أي من التصويتات الـ${of}`,
    note: "لا يوضح السجل سبب عدم التصويت. قد يكون غيابًا أو احتجاجًا أو اتفاقًا مع عضو من الجانب الآخر على ألا يصوّت كلاهما.",
  },
  table: {
    title: "كل عضو وكل تصويت", lead: "الأعمدة مرتبة من أقدم تصويت إلى أحدثه، والأرقام تطابق القائمة أسفل الجدول.",
    blanks: "الخانات الفارغة أمر عادي في بعض الأعمدة. لم يصوّت أعضاء الائتلاف على اقتراحات حجب الثقة، التي تسقط ما لم يؤيدها 61 عضوًا، ولم يشارك في بعض التصويتات سوى عدد قليل من الأعضاء.",
    search: "ابحث عن عضو", party: "الحزب", all: "كل الأحزاب", onlyBroke: "فقط من صوّتوا ضد حزبهم", member: "العضو",
    count: (n) => `المعروضون: ${n}`, empty: "لا يوجد عضو مطابق.",
    recorded: (n, of) => `${n} من أصل ${of} تصويتات`, joined: (d) => `دخل الكنيست في ${d}`, left: "تخلوا عن مقاعدهم منذ تولي الحكومة مهامها",
    cast: { for: "مع", against: "ضد", abstained: "امتنع", present: "حاضر ولم يصوّت", none: "لا صوت مسجّل", notYet: "لم يكن عضوًا بعد" },
    brokeKey: "ضد حزبه", list: "التصويتات",
  },
  counted: {
    title: "كيف تُحسب التصويتات",
    items: (n, d) => [
      `يُحسب كل تصويت على مشروع أو اقتراح كامل منذ ${d}، وعددها حتى الآن ${n}. ولا تُحسب التصويتات على بنود منفردة.`,
      "خط الحزب هو ما صوّت له معظم أعضائه الذين صوّتوا مع أو ضد. لا ينشر الكنيست مواقف الأحزاب. وعند التعادل، أو إذا صوّت عضو واحد فقط، لا يوجد خط.",
      `يظهر الصوت الغائب على أنه غائب، لا امتناعًا ولا تصويتًا ضد الحزب. ولا نمنح أحدًا درجة ولاء، لأن عدد التصويتات (${n}) أقل من أن يُحكم به على أحد.`,
    ],
  },
  gaps: {
    title: "ما لا يشمله هذا السجل",
    items: (n, d) => [
      `${n} تصويتًا على بنود منفردة وتعديلات، جرت كلها تقريبًا في جلستين ليليتين. استُبعدت حتى لا تطغى على التصويتات على المشاريع الكاملة.`,
      "الأسباب. تنشر الكنيست من صوّت وكيف، لا سبب غياب أحدهم. وكثيرًا ما يغيب الوزراء ورئيس الحكومة.",
      "التصويت برفع الأيدي، حيث لا تُسجل الأسماء.",
      `التصويتات قبل ${d}، حين كانت الأحزاب لا تزال تتفاوض.`,
    ],
  },
  official: "لا تزال قائمة الكنيست نفسها تضع يش عتيد ونفتالي بينيت والأعضاء الستة الذين انضموا إلى يشار ضمن كتلة بياحد. تضعهم هذه الصفحة حيث يجلسون الآن، وفق التقارير الصحفية.",
  source: "البيانات المفتوحة للكنيست", checked: (d) => `جرى التحقق في ${d}`, untitled: "العنوان الرسمي",
  votes: {
    46858: "الثقة بالحكومة", 46914: "إلغاء قانون إضعاف المستشار القضائي للحكومة (التصويت النهائي)", 46913: "لجنة عامة لرواتب أعضاء الكنيست", 46956: "إلغاء قانون البث (التصويت النهائي)",
    46959: "حجب الثقة، بمبادرة الليكود", 46978: "حجب الثقة، بمبادرة الليكود", 46958: "حجب الثقة، بمبادرة عوتسما يهوديت والصهيونية الدينية", 46960: "صندوق تعويضات ضريبة الأملاك (القراءة الأولى)", 46965: "لجان الكنيست الدائمة",
    46964: "لجنتا حقوق الطفل وتوجهات الجمهور", 46967: "حجب الثقة، بمبادرة الصهيونية الدينية وعوتسما يهوديت", 46968: "نقل صلاحيات إلى وزير الاقتصاد (1)", 46969: "نقل صلاحيات إلى وزير الاقتصاد (2)", 46970: "تمثيل الكتل في لجنة الخارجية والأمن", 46979: "انتخاب نواب رئيس الكنيست",
    46976: "ميزانية 2027 والطبقة الوسطى (اقتراح عاجل)", 46977: "الإنذار الأمني في 19 ديسمبر والجاهزية (اقتراح عاجل)", 46981: "صندوق تعويضات ضريبة الأملاك (القراءة الثانية)", 46980: "صندوق تعويضات ضريبة الأملاك (التصويت النهائي)",
  },
};

const fa: KnessetText = {
  title: "اعضای کنست چگونه رأی می‌دهند",
  standfirst: (d) => `هر 120 عضو، جایگاه هر یک، و رأی آن‌ها به هر لایحه و پیشنهاد کامل از زمان آغاز به کار دولت در ${d}.`,
  rest: {
    title: (n, all) => `در ${n} رأی‌گیری از ${all} رأی‌گیری اختلافی، ائتلاف به رأی‌های بیرون از خود نیاز داشت`,
    none: "در همهٔ رأی‌گیری‌های اختلافی، اعضای خود ائتلاف از مخالفان بیشتر بودند",
    text: "هر جفت نوار یک رأی‌گیری است. رأی‌گیری زمانی اختلافی است که هم رأی موافق داشته باشد و هم مخالف.",
    for: "موافق", against: "مخالف",
    note: "این محاسبه فرض می‌کند موافقان بیرون از ائتلاف رأی نمی‌دادند. در آن صورت شاید اعضای بیشتری از ائتلاف حاضر می‌شدند.",
  },
  broke: {
    title: (n) => `${n} عضو خلاف حزب خود رأی داده‌اند`, none: "هیچ عضوی خلاف حزب خود رأی نداده است",
    voted: { for: (p) => `رأی موافق داد، در حالی که بیشتر اعضای ${p} رأی مخالف دادند`, against: (p) => `رأی مخالف داد، در حالی که بیشتر اعضای ${p} رأی موافق دادند` },
    since: (n, of) => `از آن زمان: رأی ثبت‌شده در ${n} مورد از ${of}، هیچ‌کدام خلاف حزب نبود`,
    silent: (of) => `از آن زمان: در هیچ‌یک از ${of} رأی‌گیری رأیی ثبت نشده است`,
    note: "این سوابق نمی‌گوید چرا عضوی رأی نداده است. ممکن است غیبت، اعتراض، یا توافق با عضوی از طرف مقابل برای رأی ندادن هر دو باشد.",
  },
  table: {
    title: "هر عضو، هر رأی‌گیری", lead: "ستون‌ها از قدیمی‌ترین رأی‌گیری تا تازه‌ترین مرتب شده‌اند. شماره‌ها با فهرست زیر جدول یکی است.",
    blanks: "خانهٔ خالی در برخی ستون‌ها عادی است. اعضای ائتلاف به پیشنهادهای عدم اعتماد رأی ندادند، چون این پیشنهادها بدون حمایت 61 عضو رد می‌شود، و در چند رأی‌گیری تنها شمار اندکی شرکت کردند.",
    search: "جست‌وجوی عضو", party: "حزب", all: "همهٔ احزاب", onlyBroke: "فقط کسانی که خلاف حزب خود رأی دادند", member: "عضو",
    count: (n) => `${n} عضو نمایش داده می‌شود`, empty: "عضوی پیدا نشد.",
    recorded: (n, of) => `${n} از ${of} رأی‌گیری`, joined: (d) => `ورود به کنست: ${d}`, left: "از زمان آغاز به کار دولت کرسی خود را واگذار کردند",
    cast: { for: "موافق", against: "مخالف", abstained: "ممتنع", present: "حاضر، بدون رأی", none: "رأیی ثبت نشده", notYet: "هنوز عضو نبود" },
    brokeKey: "خلاف حزب خود", list: "رأی‌گیری‌ها",
  },
  counted: {
    title: "رأی‌ها چگونه شمرده می‌شوند",
    items: (n, d) => [
      `هر رأی‌گیری دربارهٔ یک طرح یا پیشنهاد کامل از ${d} به بعد شمرده می‌شود که تاکنون ${n} مورد است. رأی‌گیری دربارهٔ بندهای جداگانه شمرده نمی‌شود.`,
      "خط حزب همان رأی بیشترِ اعضایی است که موافق یا مخالف رأی داده‌اند. کنست موضع احزاب را منتشر نمی‌کند. در صورت تساوی، یا اگر فقط یک عضو رأی داده باشد، خطی وجود ندارد.",
      `رأی ثبت‌نشده همان‌طور نشان داده می‌شود و هرگز ممتنع یا رأی علیه حزب به شمار نمی‌آید. به کسی نمرهٔ وفاداری نمی‌دهیم، چون ${n} رأی‌گیری برای قضاوت دربارهٔ افراد کم است.`,
    ],
  },
  gaps: {
    title: "آنچه در این سوابق نیست",
    items: (n, d) => [
      `${n} رأی‌گیری دربارهٔ بندها و اصلاحیه‌ها که تقریباً همه در دو نشست شبانه انجام شد. آن‌ها حذف شده‌اند تا رأی‌گیری‌های اصلی را در خود گم نکنند.`,
      "دلایل. کنست منتشر می‌کند چه کسی چه رأیی داده، نه اینکه چرا کسی غایب بوده است. وزیران و نخست‌وزیر اغلب غایب‌اند.",
      "رأی‌گیری با بلند کردن دست، که در آن نام‌ها ثبت نمی‌شود.",
      `رأی‌گیری‌های پیش از ${d}، زمانی که احزاب هنوز مذاکره می‌کردند.`,
    ],
  },
  official: "فهرست خود کنست هنوز یش آتید، نفتالی بنت و شش عضوی را که به یاشار پیوستند زیر نام بیاحد می‌آورد. این صفحه بر پایهٔ گزارش رسانه‌ها آن‌ها را در جایگاه کنونی‌شان نشان می‌دهد.",
  source: "داده‌های باز کنست", checked: (d) => `بررسی‌شده در ${d}`, untitled: "عنوان رسمی",
  votes: {
    46858: "اعتماد به دولت", 46914: "لغو قانون تضعیف دادستان کل (رأی نهایی)", 46913: "کمیتهٔ عمومی حقوق اعضای کنست", 46956: "لغو قانون پخش (رأی نهایی)",
    46959: "عدم اعتماد، به پیشنهاد لیکود", 46978: "عدم اعتماد، به پیشنهاد لیکود", 46958: "عدم اعتماد، به پیشنهاد عوتسما یهودیت و صهیونیسم مذهبی", 46960: "صندوق جبران خسارت مالیات دارایی (رأی نخست)", 46965: "کمیته‌های دائمی کنست",
    46964: "کمیته‌های حقوق کودک و درخواست‌های مردمی", 46967: "عدم اعتماد، به پیشنهاد صهیونیسم مذهبی و عوتسما یهودیت", 46968: "انتقال اختیارات به وزیر اقتصاد (1)", 46969: "انتقال اختیارات به وزیر اقتصاد (2)", 46970: "سهم احزاب در کمیتهٔ امور خارجه و دفاع", 46979: "انتخاب نواب رئیس کنست",
    46976: "بودجهٔ 2027 و طبقهٔ متوسط (پیشنهاد فوری)", 46977: "هشدار امنیتی 19 دسامبر و آمادگی (پیشنهاد فوری)", 46981: "صندوق جبران خسارت مالیات دارایی (رأی دوم)", 46980: "صندوق جبران خسارت مالیات دارایی (رأی نهایی)",
  },
};

const de: KnessetText = {
  title: "Wie die Knesset-Abgeordneten abstimmen",
  standfirst: (d) => `Alle 120 Abgeordneten, auf welcher Seite sie sitzen und wie sie seit dem Amtsantritt der Regierung am ${d} über jedes ganze Gesetz und jeden ganzen Antrag abgestimmt haben.`,
  rest: {
    title: (n, all) => `Bei ${n} von ${all} umstrittenen Abstimmungen brauchte die Koalition Stimmen von außen`,
    none: "Bei jeder umstrittenen Abstimmung waren die eigenen Abgeordneten der Koalition zahlreicher als die Gegenstimmen",
    text: "Jedes Balkenpaar ist eine Abstimmung. Umstritten heißt, dass es Ja- und Neinstimmen gab.",
    for: "Dafür", against: "Dagegen",
    note: "Gerechnet, als hätten alle Befürworter außerhalb der Koalition nicht abgestimmt. Dann wären vielleicht mehr Koalitionsabgeordnete erschienen.",
  },
  broke: {
    title: (n) => `${n} Abgeordnete haben gegen die eigene Partei gestimmt`, none: "Niemand hat gegen die eigene Partei gestimmt",
    voted: { for: (p) => `Stimmte dafür, während die meisten bei ${p} dagegen stimmten`, against: (p) => `Stimmte dagegen, während die meisten bei ${p} dafür stimmten` },
    since: (n, of) => `Seither: bei ${n} von ${of} Abstimmungen eine Stimme erfasst, keine gegen die Partei`,
    silent: (of) => `Seither: bei keiner von ${of} Abstimmungen eine Stimme erfasst`,
    note: "Die Daten nennen keinen Grund, warum jemand nicht abgestimmt hat. Es kann Abwesenheit sein, Protest oder eine Absprache mit der Gegenseite, dass beide fernbleiben.",
  },
  table: {
    title: "Alle Abgeordneten, alle Abstimmungen", lead: "Die Spalten laufen von der ältesten zur neuesten Abstimmung. Die Nummern stehen in der Liste unter der Tabelle.",
    blanks: "In manchen Spalten sind Lücken normal. Die Koalition gab bei den Misstrauensanträgen keine Stimmen ab, denn diese scheitern ohne 61 Ja-Stimmen, und an einigen Abstimmungen nahmen nur wenige teil.",
    search: "Abgeordnete suchen", party: "Partei", all: "Alle Parteien", onlyBroke: "Nur wer gegen die eigene Partei gestimmt hat", member: "Name",
    count: (n) => `${n} Abgeordnete angezeigt`, empty: "Kein Treffer.",
    recorded: (n, of) => `${n} von ${of} Abstimmungen`, joined: (d) => `Seit ${d} in der Knesset`, left: "Haben ihren Sitz seit Amtsantritt der Regierung abgegeben",
    cast: { for: "Dafür", against: "Dagegen", abstained: "Enthalten", present: "Anwesend, nicht abgestimmt", none: "Keine Stimme erfasst", notYet: "Noch kein Mitglied" },
    brokeKey: "Gegen die eigene Partei", list: "Die Abstimmungen",
  },
  counted: {
    title: "Wie gezählt wird",
    items: (n, d) => [
      `Gezählt wird jede Abstimmung über ein ganzes Gesetz oder einen ganzen Antrag seit dem ${d}, bisher ${n}. Abstimmungen über einzelne Paragrafen zählen nicht.`,
      "Als Linie einer Partei gilt, wie die meisten ihrer Mitglieder gestimmt haben, die mit Ja oder Nein stimmten. Die Knesset veröffentlicht keine Parteilinien. Bei Gleichstand oder nur einer Stimme gibt es keine Linie.",
      `Eine fehlende Stimme wird als fehlend gezeigt, nie als Enthaltung oder als Stimme gegen die Partei. Niemand bekommt eine Loyalitätsnote, denn ${n} Abstimmungen sind zu wenige, um jemanden danach zu beurteilen.`,
    ],
  },
  gaps: {
    title: "Was hier fehlt",
    items: (n, d) => [
      `${n} Abstimmungen über einzelne Paragrafen und Änderungsanträge, fast alle in zwei Nachtsitzungen. Sie würden die Abstimmungen über ganze Gesetze überdecken.`,
      "Gründe. Die Knesset veröffentlicht, wer wie gestimmt hat, nicht warum jemand fehlte. Minister und der Ministerpräsident fehlen oft.",
      "Abstimmungen per Handzeichen, bei denen keine Namen erfasst werden.",
      `Abstimmungen vor dem ${d}, als die Parteien noch verhandelten.`,
    ],
  },
  official: "Die Knesset führt Yesh Atid, Naftali Bennett und die sechs zu Yashar! gewechselten Abgeordneten noch unter B'Yachad. Diese Seite ordnet sie nach Presseberichten dort ein, wo sie heute sitzen.",
  source: "Offene Daten der Knesset", checked: (d) => `Geprüft am ${d}`, untitled: "Offizieller Titel",
  votes: {
    46858: "Vertrauen in die Regierung", 46914: "Gesetz zur Schwächung der Generalstaatsanwaltschaft aufheben (Schlussabstimmung)", 46913: "Öffentlicher Ausschuss zu den Diäten", 46956: "Rundfunkgesetz aufheben (Schlussabstimmung)",
    46959: "Misstrauensantrag des Likud", 46978: "Misstrauensantrag des Likud", 46958: "Misstrauensantrag von Otzma Yehudit und Religiösem Zionismus", 46960: "Entschädigungsfonds der Vermögensteuer (erste Lesung)", 46965: "Ständige Ausschüsse der Knesset",
    46964: "Ausschüsse für Kinderrechte und Bürgeranliegen", 46967: "Misstrauensantrag von Religiösem Zionismus und Otzma Yehudit", 46968: "Befugnisse an den Wirtschaftsminister (1)", 46969: "Befugnisse an den Wirtschaftsminister (2)", 46970: "Parteisitze im Ausschuss für Außen- und Sicherheitspolitik", 46979: "Wahl der stellvertretenden Knessetpräsidenten",
    46976: "Der Haushalt 2027 und die Mittelschicht (Dringlichkeitsantrag)", 46977: "Sicherheitswarnung vom 19. Dezember und Bereitschaft (Dringlichkeitsantrag)", 46981: "Entschädigungsfonds der Vermögensteuer (zweite Lesung)", 46980: "Entschädigungsfonds der Vermögensteuer (Schlussabstimmung)",
  },
};

const fr: KnessetText = {
  title: "Comment votent les députés de la Knesset",
  standfirst: (d) => `Les 120 députés, le côté où chacun siège et leur vote sur chaque texte complet depuis l'entrée en fonction du gouvernement, le ${d}.`,
  rest: {
    title: (n, all) => `Dans ${n} votes disputés sur ${all}, la coalition a eu besoin de voix extérieures`,
    none: "Dans tous les votes disputés, les députés de la coalition étaient à eux seuls plus nombreux que les opposants",
    text: "Chaque paire de barres est un vote. Un vote est disputé quand il y a des voix pour et des voix contre.",
    for: "Pour", against: "Contre",
    note: "Calcul fait comme si tous ceux qui ont voté pour hors de la coalition n'avaient pas voté. Davantage de députés de la coalition seraient peut-être alors venus.",
  },
  broke: {
    title: (n) => `${n} députés ont voté contre leur propre parti`, none: "Aucun député n'a voté contre son propre parti",
    voted: { for: (p) => `A voté pour quand la plupart des élus de ${p} votaient contre`, against: (p) => `A voté contre quand la plupart des élus de ${p} votaient pour` },
    since: (n, of) => `Depuis : un vote enregistré dans ${n} cas sur ${of}, aucun contre le parti`,
    silent: (of) => `Depuis : aucun vote enregistré sur ${of}`,
    note: "Le relevé ne dit pas pourquoi un député n'a pas voté. Il peut s'agir d'une absence, d'une protestation ou d'un accord avec un député de l'autre camp pour ne voter ni l'un ni l'autre.",
  },
  table: {
    title: "Chaque député, chaque vote", lead: "Les colonnes vont du vote le plus ancien au plus récent. Les numéros renvoient à la liste sous le tableau.",
    blanks: "Dans certaines colonnes, les cases vides sont normales. Les députés de la coalition n'ont pas voté sur les motions de censure, rejetées si 61 députés ne les soutiennent pas, et quelques votes n'ont réuni que peu de députés.",
    search: "Chercher un député", party: "Parti", all: "Tous les partis", onlyBroke: "Seulement ceux qui ont voté contre leur parti", member: "Député",
    count: (n) => `${n} députés affichés`, empty: "Aucun député ne correspond.",
    recorded: (n, of) => `${n} votes sur ${of}`, joined: (d) => `Siège depuis le ${d}`, left: "Ont cédé leur siège depuis l'entrée en fonction du gouvernement",
    cast: { for: "Pour", against: "Contre", abstained: "Abstention", present: "Présent, n'a pas voté", none: "Aucun vote enregistré", notYet: "Pas encore député" },
    brokeKey: "Contre son propre parti", list: "Les votes",
  },
  counted: {
    title: "Comment les votes sont comptés",
    items: (n, d) => [
      `Chaque vote sur un texte ou une motion dans son ensemble depuis le ${d} compte, soit ${n} à ce jour. Les votes sur des articles isolés ne comptent pas.`,
      "La ligne d'un parti est le vote de la plupart de ses élus qui ont voté pour ou contre. La Knesset ne publie pas les consignes de parti. En cas d'égalité, ou si un seul élu a voté, il n'y a pas de ligne.",
      `Un vote manquant est indiqué comme tel, jamais comme une abstention ni comme un vote contre le parti. Personne ne reçoit de note de loyauté : ${n} votes, c'est trop peu pour juger quelqu'un.`,
    ],
  },
  gaps: {
    title: "Ce que ce relevé ne contient pas",
    items: (n, d) => [
      `${n} votes sur des articles isolés et des amendements, presque tous pendant deux séances de nuit. Ils noieraient les votes sur les textes complets.`,
      "Les raisons. La Knesset publie qui a voté et comment, pas pourquoi quelqu'un manquait. Les ministres et le premier ministre sont souvent absents.",
      "Les votes à main levée, où aucun nom n'est relevé.",
      `Les votes d'avant le ${d}, quand les partis négociaient encore.`,
    ],
  },
  official: "La liste de la Knesset range encore Yesh Atid, Naftali Bennett et les six députés passés à Yashar! sous B'Yachad. Cette page les place là où ils siègent aujourd'hui, d'après la presse.",
  source: "Données ouvertes de la Knesset", checked: (d) => `Vérifié le ${d}`, untitled: "Titre officiel",
  votes: {
    46858: "Confiance au gouvernement", 46914: "Abroger la loi affaiblissant le conseiller juridique du gouvernement (vote final)", 46913: "Commission publique sur la rémunération des députés", 46956: "Abroger la loi sur l'audiovisuel (vote final)",
    46959: "Motion de censure du Likoud", 46978: "Motion de censure du Likoud", 46958: "Motion de censure d'Otzma Yehudit et du Sionisme religieux", 46960: "Fonds d'indemnisation de l'impôt foncier (première lecture)", 46965: "Commissions permanentes de la Knesset",
    46964: "Commissions des droits de l'enfant et des requêtes du public", 46967: "Motion de censure du Sionisme religieux et d'Otzma Yehudit", 46968: "Transfert de pouvoirs au ministre de l'Économie (1)", 46969: "Transfert de pouvoirs au ministre de l'Économie (2)", 46970: "Sièges des partis à la commission des Affaires étrangères et de la Défense", 46979: "Élection des vice-présidents de la Knesset",
    46976: "Le budget 2027 et la classe moyenne (motion urgente)", 46977: "L'alerte de sécurité du 19 décembre et l'état de préparation (motion urgente)", 46981: "Fonds d'indemnisation de l'impôt foncier (deuxième lecture)", 46980: "Fonds d'indemnisation de l'impôt foncier (vote final)",
  },
};

const zh: KnessetText = {
  title: "以色列议员如何投票",
  standfirst: (d) => `全部120名议员、各自所在的阵营，以及自${d}政府就职以来他们在每项完整法案和动议上的投票。`,
  rest: {
    title: (n, all) => `在${all}次有争议的表决中，执政联盟有${n}次需要外部选票`,
    none: "在每次有争议的表决中，执政联盟自身的票数都多于反对票",
    text: "每对横条代表一次表决。既有赞成票又有反对票的表决算作有争议。",
    for: "赞成", against: "反对",
    note: "计算时假设联盟以外的赞成者都没有投票。若真如此，可能会有更多联盟议员到场。",
  },
  broke: {
    title: (n) => `${n}名议员曾投票反对本党`, none: "没有议员投票反对本党",
    voted: { for: (p) => `投赞成票，而${p}多数议员投反对票`, against: (p) => `投反对票，而${p}多数议员投赞成票` },
    since: (n, of) => `此后：${of}次表决中有${n}次投票记录，没有一次反对本党`,
    silent: (of) => `此后：${of}次表决中没有任何投票记录`,
    note: "记录不说明议员为何没有投票。可能是缺席、抗议，或与对方阵营议员约定双方都不投票。",
  },
  table: {
    title: "每名议员，每次表决", lead: "各列从最早的表决排到最近的表决，编号与表格下方的列表对应。",
    blanks: "某些列出现空白属正常情况。不信任动议须有61名议员支持才能通过，执政联盟议员没有参加投票；另有几次表决只有少数议员参加。",
    search: "查找议员", party: "政党", all: "所有政党", onlyBroke: "只看曾反对本党的议员", member: "议员",
    count: (n) => `显示${n}名议员`, empty: "没有符合条件的议员。",
    recorded: (n, of) => `${of}次表决中投票${n}次`, joined: (d) => `${d}就任`, left: "政府就职后让出席位的议员",
    cast: { for: "赞成", against: "反对", abstained: "弃权", present: "在场未投票", none: "无投票记录", notYet: "尚未就任" },
    brokeKey: "反对本党", list: "各次表决",
  },
  counted: {
    title: "如何统计表决",
    items: (n, d) => [
      `自${d}以来，针对完整法案或动议的每次表决都计入，目前共${n}次。针对单项条款的表决不计入。`,
      "政党立场指该党投赞成或反对票的议员中多数人的投票。议会不公布政党立场。票数相等或只有一人投票时，不设立场。",
      `没有投票记录就如实标明，绝不算作弃权或违背本党。这里不给任何人打忠诚分，因为${n}次表决太少，不足以评判个人。`,
    ],
  },
  gaps: {
    title: "这份记录没有包括什么",
    items: (n, d) => [
      `${n}次针对单项条款和修正案的表决，几乎都发生在两个通宵会议中。若列入，会淹没对完整法案的表决。`,
      "原因。议会公布谁投了什么票，但不公布缺席原因。部长和总理经常缺席。",
      "举手表决，因为不记录姓名。",
      `${d}之前的表决，当时各党仍在谈判。`,
    ],
  },
  official: "议会自己的名单仍把Yesh Atid、纳夫塔利·贝内特和六名加入Yashar!的议员列在B'Yachad名下。本页依据媒体报道，按他们目前的位置排列。",
  source: "以色列议会开放数据", checked: (d) => `核对日期：${d}`, untitled: "官方标题",
  votes: {
    46858: "对政府的信任表决", 46914: "废除削弱总检察长的法律（最终表决）", 46913: "议员薪酬公共委员会", 46956: "废除广播法（最终表决）",
    46959: "利库德集团提出的不信任动议", 46978: "利库德集团提出的不信任动议", 46958: "犹太力量党和宗教犹太复国主义提出的不信任动议", 46960: "财产税赔偿基金（一读）", 46965: "议会常设委员会",
    46964: "儿童权利委员会和公众请愿委员会", 46967: "宗教犹太复国主义和犹太力量党提出的不信任动议", 46968: "向经济部长移交权力（1）", 46969: "向经济部长移交权力（2）", 46970: "外交与国防委员会的政党席位", 46979: "选举议会副议长",
    46976: "2027年预算与中产阶级（紧急动议）", 46977: "12月19日的安全警报与战备（紧急动议）", 46981: "财产税赔偿基金（二读）", 46980: "财产税赔偿基金（最终表决）",
  },
};

export const KNESSET_TEXT: Record<Lang, KnessetText> = { en, he, ar, fa, de, fr, zh };
