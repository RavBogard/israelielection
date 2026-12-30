import type { Lang } from "./index";

/**
 * The home page while the hand-checked government is in office (components/GovernmentHome.tsx): five questions, each
 * answered in a sentence. Numbers, dates and party names arrive in the edition's own form. Facts come from
 * data/government-in-office.json and are pinned by components/GovernmentHome.test.ts. Hebrew written fresh, not translated.
 */
export type GovernmentHomeText = {
  /** The opening question. `answer` is shown while the coalition is short of a majority. */
  lasts: { q: string; answer: (pm: string, seats: string, of: string) => string; plain: string; link: string };
  title: (pm: string, seats: string, of: string) => string;
  sworn: (date: string, checked: string) => string;
  holds: {
    q: string; answer: (votes: string, support: string, majority: string) => string;
    dealsH: string; deals: (utj: string) => string; supportH: (raam: string) => string; support: (raam: string) => string;
    abstainH: (jl: string) => string; abstain: (n: string, yes: string, no: string) => string;
  };
  strains: { q: string; answer: (utj: string) => string };
  next: { q: string; answer: (date: string) => string; plain: string };
  ends: {
    q: string; answer: (majority: string, bloc: string) => string; noVote: string;
    bloc: string; short: (n: string) => string; needed: (majority: string) => string;
    budgetH: string; budget: (date: string) => string; voteH: string; vote: (majority: string) => string;
    pmH: string; pm: string; partnerH: string; partner: string; noneH: string; none: (date: string) => string;
  };
  links: { who: string; opposition: string; agreements: string; disputes: string; dates: string; timeline: string; ends: string; builder: string; voters: string; votes: string };
};

const en: GovernmentHomeText = {
  lasts: { q: "Will this government last?", answer: (pm, s, of) => `${pm} has ${s} of ${of} seats, so his coalition alone is not sure of winning a contested vote. These are the dates that could bring it down.`, plain: "These are the dates that could bring it down.", link: "Every date, and every way it could end" },
  title: (pm, s, of) => `${pm} governs with ${s} of ${of} seats`,
  sworn: (d, c) => `Sworn in ${d}. Seats and dates checked ${c}.`,
  holds: {
    q: "What holds it together?", answer: (v, s, m) => `With ${s}, the government has ${v} votes. Take away any one party and it has fewer than ${m}.`,
    dealsH: "The agreements", deals: (u) => `${u} joined in return for a law that keeps an exemption for yeshiva students. The main agreement blocks the final budget votes until Basic Law: Service passes.`,
    supportH: (r) => `The votes of ${r}`, support: (r) => `${r} voted for the government without joining it, and is asking to join.`,
    abstainH: (j) => `The ${j}'s abstention`, abstain: (n, y, no) => `Its ${n} members abstained when the government was sworn in. Had they voted against, it would have lost, ${y} to ${no}.`,
  },
  strains: { q: "Where is it strained?", answer: (u) => `${u} stands against the other four coalition parties on the draft, and on marriage and conversion.` },
  next: { q: "What is due next?", answer: (d) => `The deadline that matters most is the budget's: it must pass by ${d}.`, plain: "These are the next dates set by law, by the agreements or in press reports." },
  ends: {
    q: "What could end it?", answer: (m, b) => `Voting it out takes ${m} members. Netanyahu's bloc has ${b}.`, noVote: "A missed budget deadline needs no vote at all.",
    bloc: "Netanyahu bloc", short: (n) => `${n} short`, needed: (m) => `${m} needed`,
    budgetH: "The budget deadline passes", budget: (d) => `If the 2027 budget has not passed by ${d}, the Knesset dissolves by law and an election follows.`,
    voteH: "The Knesset votes it out", vote: (m) => `With ${m} votes, members can dissolve the Knesset or put a named replacement in office.`,
    pmH: "The prime minister goes", pm: "A resignation or death counts as the whole government resigning, and talks on a new one begin.",
    partnerH: "A partner leaves", partner: "Nothing follows automatically. A minority government can stay in office and look for votes one bill at a time.",
    noneH: "None of these", none: (d) => `The next election is due ${d}, if the Knesset serves its full term.`,
  },
  links: { who: "Who is in the government", opposition: "Who is outside it", agreements: "The agreements, clause by clause", disputes: "Each dispute explained", dates: "Every date to watch", timeline: "How it got here", ends: "Every way it could end", builder: "Try other coalitions", voters: "How Israel voted", votes: "Members and votes" },
};

const he: GovernmentHomeText = {
  lasts: { q: "האם הממשלה הזאת תחזיק מעמד?", answer: (pm, s, of) => `ל${pm} יש ${s} מתוך ${of} מנדטים, ולכן הקואליציה לבדה לא מבטיחה לו ניצחון בהצבעה שנויה במחלוקת. אלה המועדים שעלולים להפיל את הממשלה.`, plain: "אלה המועדים שעלולים להפיל את הממשלה.", link: "כל המועדים וכל הדרכים לסוף הממשלה" },
  title: (pm, s, of) => `${pm} מושל עם ${s} מתוך ${of} מנדטים`,
  sworn: (d, c) => `הממשלה הושבעה ב־${d}. המנדטים והמועדים נבדקו ב־${c}.`,
  holds: {
    q: "מה מחזיק אותה?", answer: (v, s, m) => `עם ${s} יש לממשלה ${v} קולות. בלי אחת המפלגות, לא משנה איזו, יש לה פחות מ־${m}.`,
    dealsH: "ההסכמים", deals: (u) => `${u} הצטרפה תמורת חוק שישמור על פטור ללומדי תורה. ההסכם הראשי חוסם את ההצבעות הסופיות על התקציב עד שיעבור חוק־יסוד: השירות.`,
    supportH: (r) => `הקולות של ${r}`, support: (r) => `${r} הצביעה בעד הממשלה בלי להצטרף אליה, ומבקשת להיכנס.`,
    abstainH: (j) => `ההימנעות של ${j}`, abstain: (n, y, no) => `${n} חבריה נמנעו בהצבעה על הקמת הממשלה. אילו הצביעו נגד, הממשלה הייתה מפסידה ${no} מול ${y}.`,
  },
  strains: { q: "איפה היא נסדקת?", answer: (u) => `${u} ניצבת מול ארבע השותפות האחרות בקואליציה בעניין הגיוס ובעניין הנישואין והגיור.` },
  next: { q: "מה צפוי עכשיו?", answer: (d) => `המועד החשוב ביותר הוא של התקציב: צריך להעביר אותו עד ${d}.`, plain: "אלה המועדים הקרובים שנקבעו בחוק, בהסכמים או לפי דיווחים בתקשורת." },
  ends: {
    q: "מה עלול להפיל אותה?", answer: (m, b) => `כדי להפיל אותה בהצבעה דרושים ${m} חברי כנסת. לגוש נתניהו יש ${b}.`, noVote: "אם מועד התקציב יוחמץ, אין צורך בהצבעה כלל.",
    bloc: "גוש נתניהו", short: (n) => `חסרים ${n}`, needed: (m) => `דרושים ${m}`,
    budgetH: "מועד התקציב חולף", budget: (d) => `אם תקציב 2027 לא יאושר עד ${d}, הכנסת תתפזר על פי חוק וייערכו בחירות.`,
    voteH: "הכנסת מצביעה נגדה", vote: (m) => `ברוב של ${m} אפשר לפזר את הכנסת או להשביע ממשלה חלופית שהוסכם מי יעמוד בראשה.`,
    pmH: "ראש הממשלה עוזב את תפקידו", pm: "התפטרות או פטירה נחשבות להתפטרות הממשלה כולה, ומתחיל משא ומתן על ממשלה חדשה.",
    partnerH: "שותפה פורשת", partner: "שום דבר לא קורה מאליו. ממשלת מיעוט יכולה להמשיך לכהן ולחפש רוב לכל חוק בנפרד.",
    noneH: "כל אלה לא קורים", none: (d) => `הבחירות הבאות ייערכו ב־${d}, אם הכנסת תשלים את כהונתה.`,
  },
  links: { who: "מי בממשלה", opposition: "מי מחוץ לה", agreements: "ההסכמים, סעיף אחר סעיף", disputes: "הסבר על כל מחלוקת", dates: "כל המועדים", timeline: "איך הגענו לכאן", ends: "כל הדרכים לסוף הממשלה", builder: "לנסות קואליציות אחרות", voters: "איך הצביעה ישראל", votes: "חברי הכנסת וההצבעות" },
};

const ar: GovernmentHomeText = {
  lasts: { q: "هل ستصمد هذه الحكومة؟", answer: (pm, s, of) => `لدى ${pm} ${s} مقعدًا من ${of}، ولذلك لا يضمن ائتلافه وحده الفوز في تصويت خلافي. هذه هي المواعيد التي قد تُسقط الحكومة.`, plain: "هذه هي المواعيد التي قد تُسقط الحكومة.", link: "كل المواعيد وكل الطرق التي قد تنتهي بها" },
  title: (pm, s, of) => `${pm} يحكم بـ${s} مقعدًا من ${of}`,
  sworn: (d, c) => `أدت الحكومة اليمين في ${d}. جرى التحقق من المقاعد والمواعيد في ${c}.`,
  holds: {
    q: "ما الذي يبقيها متماسكة؟", answer: (v, s, m) => `مع ${s} تملك الحكومة ${v} صوتًا. وإذا خرج أي حزب منها هبطت إلى أقل من ${m}.`,
    dealsH: "الاتفاقات", deals: (u) => `انضمت ${u} مقابل قانون يُبقي على إعفاء طلاب المدارس الدينية. ويمنع الاتفاق الرئيسي التصويت النهائي على الميزانية إلى أن يُقرّ قانون الأساس: الخدمة.`,
    supportH: (r) => `أصوات ${r}`, support: (r) => `صوتت ${r} لصالح الحكومة من دون أن تنضم إليها، وهي تطلب الانضمام.`,
    abstainH: (j) => `امتناع ${j}`, abstain: (n, y, no) => `امتنع أعضاؤها، وعددهم ${n}، عند التصويت على تنصيب الحكومة. لو صوتوا ضدها لخسرت: ${y} مع و${no} ضد.`,
  },
  strains: { q: "أين تتوتر العلاقات داخلها؟", answer: (u) => `تقف ${u} في مواجهة أحزاب الائتلاف الأربعة الأخرى في مسألة التجنيد وفي مسألة الزواج واعتناق اليهودية.` },
  next: { q: "ما المواعيد المقبلة؟", answer: (d) => `أهم موعد هو موعد الميزانية: يجب إقرارها حتى ${d}.`, plain: "هذه أقرب المواعيد التي حددها القانون أو الاتفاقات أو التقارير الصحفية." },
  ends: {
    q: "ما الذي قد ينهيها؟", answer: (m, b) => `إسقاطها بالتصويت يحتاج إلى ${m} عضوًا. لدى كتلة نتنياهو ${b}.`, noVote: "أما تفويت موعد الميزانية فلا يحتاج إلى أي تصويت.",
    bloc: "كتلة نتنياهو", short: (n) => `ينقصها ${n}`, needed: (m) => `المطلوب ${m}`,
    budgetH: "يمر موعد الميزانية", budget: (d) => `إذا لم تُقرّ ميزانية 2027 حتى ${d}، يُحلّ الكنيست بحكم القانون وتُجرى انتخابات.`,
    voteH: "يُسقطها الكنيست بالتصويت", vote: (m) => `بأغلبية ${m} صوتًا يمكن حلّ الكنيست أو تنصيب حكومة بديلة يُسمّى رئيسها.`,
    pmH: "يغادر رئيس الحكومة منصبه", pm: "تُعدّ الاستقالة أو الوفاة استقالة للحكومة كلها، وتبدأ مفاوضات على حكومة جديدة.",
    partnerH: "ينسحب أحد الشركاء", partner: "لا يحدث شيء تلقائيًا. يمكن لحكومة أقلية أن تبقى وأن تبحث عن أغلبية لكل قانون على حدة.",
    noneH: "لا يحدث أي من ذلك", none: (d) => `موعد الانتخابات المقبلة ${d}، إذا أكمل الكنيست ولايته.`,
  },
  links: { who: "من في الحكومة", opposition: "من خارجها", agreements: "الاتفاقات بندًا بندًا", disputes: "شرح كل خلاف", dates: "كل المواعيد", timeline: "كيف وصلنا إلى هنا", ends: "كل السبل التي قد تنتهي بها", builder: "جرّب ائتلافات أخرى", voters: "كيف صوتت إسرائيل", votes: "الأعضاء والتصويتات" },
};

const fa: GovernmentHomeText = {
  lasts: { q: "آیا این دولت دوام می‌آورد؟", answer: (pm, s, of) => `${pm} ${s} کرسی از ${of} کرسی را دارد؛ بنابراین ائتلاف او به‌تنهایی پیروزی در رأی‌گیری‌های مناقشه‌برانگیز را تضمین نمی‌کند. این تاریخ‌ها ممکن است دولت را سرنگون کنند.`, plain: "این تاریخ‌ها ممکن است دولت را سرنگون کنند.", link: "همهٔ تاریخ‌ها و همهٔ راه‌های پایان دولت" },
  title: (pm, s, of) => `${pm} با ${s} کرسی از ${of} حکومت می‌کند`,
  sworn: (d, c) => `دولت در ${d} سوگند خورد. کرسی‌ها و تاریخ‌ها در ${c} بررسی شده است.`,
  holds: {
    q: "چه چیزی آن را سر پا نگه می‌دارد؟", answer: (v, s, m) => `دولت با ${s} دارای ${v} رأی است. با رفتن هر یک از حزب‌ها، رأی‌هایش به کمتر از ${m} می‌رسد.`,
    dealsH: "توافق‌ها", deals: (u) => `${u} در ازای قانونی به دولت پیوست که معافیت طلاب مدارس دینی را حفظ می‌کند. توافق اصلی، رأی‌گیری‌های نهایی بودجه را تا تصویب «قانون پایه: خدمت» متوقف می‌کند.`,
    supportH: (r) => `رأی‌های ${r}`, support: (r) => `${r} بی‌آنکه به دولت بپیوندد به آن رأی داد و خواهان پیوستن است.`,
    abstainH: (j) => `رأی ممتنع ${j}`, abstain: (n, y, no) => `${n} عضو آن هنگام رأی به تشکیل دولت رأی ممتنع دادند. اگر رأی مخالف می‌دادند، دولت با ${y} موافق در برابر ${no} مخالف شکست می‌خورد.`,
  },
  strains: { q: "شکاف‌هایش کجاست؟", answer: (u) => `${u} در موضوع سربازی و در موضوع ازدواج و گرویدن به یهودیت در برابر چهار حزب دیگر ائتلاف ایستاده است.` },
  next: { q: "موعدهای بعدی کدام‌اند؟", answer: (d) => `مهم‌ترین موعد مربوط به بودجه است: باید تا ${d} تصویب شود.`, plain: "این‌ها نزدیک‌ترین موعدهایی است که قانون، توافق‌ها یا گزارش رسانه‌ها تعیین کرده‌اند." },
  ends: {
    q: "چه چیزی می‌تواند به آن پایان دهد؟", answer: (m, b) => `برکناری آن با رأی‌گیری ${m} نماینده می‌خواهد. بلوک نتانیاهو ${b} نماینده دارد.`, noVote: "اما اگر موعد بودجه از دست برود، هیچ رأی‌گیری‌ای لازم نیست.",
    bloc: "بلوک نتانیاهو", short: (n) => `${n} رأی کم دارد`, needed: (m) => `${m} لازم است`,
    budgetH: "موعد بودجه می‌گذرد", budget: (d) => `اگر بودجهٔ 2027 تا ${d} تصویب نشود، کنست طبق قانون منحل می‌شود و انتخابات برگزار می‌شود.`,
    voteH: "کنست با رأی آن را کنار می‌گذارد", vote: (m) => `با ${m} رأی می‌توان کنست را منحل کرد یا دولت جایگزینی با نخست‌وزیر مشخص بر سر کار آورد.`,
    pmH: "نخست‌وزیر کنار می‌رود", pm: "استعفا یا درگذشت او به معنای استعفای کل دولت است و گفت‌وگو برای دولتی تازه آغاز می‌شود.",
    partnerH: "یکی از شریکان می‌رود", partner: "هیچ چیز خودبه‌خود رخ نمی‌دهد. دولت اقلیت می‌تواند بماند و برای هر لایحه جداگانه رأی جمع کند.",
    noneH: "هیچ‌یک از این‌ها رخ ندهد", none: (d) => `موعد انتخابات بعدی ${d} است، اگر کنست دورهٔ خود را کامل کند.`,
  },
  links: { who: "چه کسانی در دولت‌اند", opposition: "چه کسانی بیرون از آن‌اند", agreements: "توافق‌ها، بند به بند", disputes: "شرح هر اختلاف", dates: "همهٔ موعدها", timeline: "چگونه به اینجا رسید", ends: "همهٔ راه‌های پایان دولت", builder: "ائتلاف‌های دیگر را بیازمایید", voters: "اسرائیل چگونه رأی داد", votes: "نمایندگان و رأی‌ها" },
};

const de: GovernmentHomeText = {
  lasts: { q: "Hält diese Regierung?", answer: (pm, s, of) => `${pm} hat ${s} von ${of} Sitzen. Bei umstrittenen Abstimmungen reicht seine Koalition allein deshalb nicht sicher aus. An diesen Terminen könnte die Regierung scheitern.`, plain: "An diesen Terminen könnte die Regierung scheitern.", link: "Alle Termine und alle Wege, wie sie enden könnte" },
  title: (pm, s, of) => `${pm} regiert mit ${s} von ${of} Sitzen`,
  sworn: (d, c) => `Vereidigt am ${d}. Sitze und Termine geprüft am ${c}.`,
  holds: {
    q: "Was hält sie zusammen?", answer: (v, s, m) => `Mit ${s} hat die Regierung ${v} Stimmen. Fällt eine der Parteien weg, gleich welche, sind es weniger als ${m}.`,
    dealsH: "Die Verträge", deals: (u) => `${u} trat bei und erhielt dafür die Zusage eines Gesetzes, das Jeschiwa-Studenten weiter befreit. Der Hauptvertrag sperrt die letzten Abstimmungen über den Haushalt, bis das Grundgesetz: Dienst verabschiedet ist.`,
    supportH: (r) => `Die Stimmen von ${r}`, support: (r) => `${r} stimmte für die Regierung, ohne ihr beizutreten, und möchte aufgenommen werden.`,
    abstainH: (j) => `Die Enthaltung: ${j}`, abstain: (n, y, no) => `Die ${n} Abgeordneten enthielten sich bei der Wahl der Regierung. Hätten sie dagegen gestimmt, wäre sie mit ${y} zu ${no} gescheitert.`,
  },
  strains: { q: "Wo ist sie gespannt?", answer: (u) => `${u} steht bei der Wehrpflicht sowie bei Ehe und Konversion gegen die vier anderen Koalitionsparteien.` },
  next: { q: "Was steht als Nächstes an?", answer: (d) => `Der wichtigste Termin ist der Haushalt: Er muss bis zum ${d} verabschiedet sein.`, plain: "Das sind die nächsten Termine nach Gesetz, Verträgen oder Presseberichten." },
  ends: {
    q: "Was könnte sie beenden?", answer: (m, b) => `Um sie abzuwählen, braucht es ${m} Abgeordnete. Der Netanjahu-Block hat ${b}.`, noVote: "Wird die Haushaltsfrist verpasst, ist gar keine Abstimmung nötig.",
    bloc: "Netanjahu-Block", short: (n) => `${n} fehlen`, needed: (m) => `${m} nötig`,
    budgetH: "Die Haushaltsfrist verstreicht", budget: (d) => `Ist der Haushalt 2027 bis zum ${d} nicht verabschiedet, löst sich die Knesset kraft Gesetzes auf und es wird gewählt.`,
    voteH: "Die Knesset wählt sie ab", vote: (m) => `Mit ${m} Stimmen können die Abgeordneten die Knesset auflösen oder eine namentlich benannte Ersatzregierung einsetzen.`,
    pmH: "Der Regierungschef scheidet aus", pm: "Rücktritt oder Tod gelten als Rücktritt der ganzen Regierung, und Gespräche über eine neue beginnen.",
    partnerH: "Ein Partner geht", partner: "Automatisch folgt daraus nichts. Eine Minderheitsregierung kann im Amt bleiben und sich für jedes Gesetz Stimmen suchen.",
    noneH: "Nichts davon", none: (d) => `Die nächste Wahl ist am ${d} fällig, wenn die Knesset ihre volle Amtszeit erreicht.`,
  },
  links: { who: "Wer in der Regierung ist", opposition: "Wer draußen ist", agreements: "Die Verträge, Klausel für Klausel", disputes: "Jeder Streit erklärt", dates: "Alle Termine", timeline: "Wie es dazu kam", ends: "Alle Wege zum Ende", builder: "Andere Koalitionen ausprobieren", voters: "Wie Israel gewählt hat", votes: "Abgeordnete und Abstimmungen" },
};

const fr: GovernmentHomeText = {
  lasts: { q: "Ce gouvernement va-t-il durer ?", answer: (pm, s, of) => `${pm} dispose de ${s} sièges sur ${of} : sa coalition seule n’est donc pas assurée de gagner un vote disputé. Voici les dates qui pourraient le faire tomber.`, plain: "Voici les dates qui pourraient le faire tomber.", link: "Toutes les dates et toutes les façons dont il pourrait finir" },
  title: (pm, s, of) => `${pm} gouverne avec ${s} sièges sur ${of}`,
  sworn: (d, c) => `Investi le ${d}. Sièges et dates vérifiés le ${c}.`,
  holds: {
    q: "Qu'est-ce qui le fait tenir ?", answer: (v, s, m) => `Avec ${s}, le gouvernement dispose de ${v} voix. Qu'un seul parti s'en aille, n'importe lequel, et il passe sous les ${m}.`,
    dealsH: "Les accords", deals: (u) => `${u} a rejoint la coalition en échange d'une loi qui maintient une exemption pour les étudiants de yeshiva. L'accord principal bloque les derniers votes du budget jusqu'à l'adoption de la Loi fondamentale : le service.`,
    supportH: (r) => `Les voix de ${r}`, support: (r) => `${r} a voté pour le gouvernement sans y entrer, et demande à le rejoindre.`,
    abstainH: (j) => `L'abstention de la ${j}`, abstain: (n, y, no) => `Ses ${n} députés se sont abstenus lors du vote d'investiture. S'ils avaient voté contre, le gouvernement aurait perdu, ${y} voix contre ${no}.`,
  },
  strains: { q: "Où sont les tensions ?", answer: (u) => `${u} s'oppose aux quatre autres partis de la coalition sur la conscription, ainsi que sur le mariage et la conversion.` },
  next: { q: "Quelles sont les prochaines échéances ?", answer: (d) => `L'échéance la plus importante est celle du budget : il doit être adopté au plus tard le ${d}.`, plain: "Voici les prochaines dates fixées par la loi, par les accords ou annoncées par la presse." },
  ends: {
    q: "Qu'est-ce qui pourrait y mettre fin ?", answer: (m, b) => `Pour le renverser par un vote, il faut ${m} députés. Le bloc Netanyahou en a ${b}.`, noVote: "Si l'échéance du budget est manquée, aucun vote n'est nécessaire.",
    bloc: "Bloc Netanyahou", short: (n) => `il en manque ${n}`, needed: (m) => `${m} requis`,
    budgetH: "L'échéance du budget passe", budget: (d) => `Si le budget 2027 n'est pas adopté au plus tard le ${d}, la Knesset est dissoute par la loi et une élection suit.`,
    voteH: "La Knesset le renverse", vote: (m) => `Avec ${m} voix, les députés peuvent dissoudre la Knesset ou investir un autre gouvernement dont le chef est désigné.`,
    pmH: "Le Premier ministre s'en va", pm: "Une démission ou un décès vaut démission de tout le gouvernement, et des négociations s'ouvrent pour en former un autre.",
    partnerH: "Un partenaire s'en va", partner: "Rien n'est automatique. Un gouvernement minoritaire peut rester en place et chercher des voix texte par texte.",
    noneH: "Rien de tout cela", none: (d) => `La prochaine élection est prévue le ${d}, si la Knesset va au bout de son mandat.`,
  },
  links: { who: "Qui est au gouvernement", opposition: "Qui est en dehors", agreements: "Les accords, clause par clause", disputes: "Chaque désaccord expliqué", dates: "Toutes les échéances", timeline: "Comment on en est arrivé là", ends: "Toutes les fins possibles", builder: "Essayer d'autres coalitions", voters: "Comment Israël a voté", votes: "Députés et votes" },
};

const zh: GovernmentHomeText = {
  lasts: { q: "这届政府能撑下去吗？", answer: (pm, s, of) => `${pm}在 ${of} 个席位中拥有 ${s} 席，因此仅靠执政联盟无法确保赢得有争议的表决。以下日期可能导致政府垮台。`, plain: "以下日期可能导致政府垮台。", link: "所有日期，以及政府可能终结的所有方式" },
  title: (pm, s, of) => `${pm}以${of}席中的${s}席执政`,
  sworn: (d, c) => `政府于${d}宣誓就职。席位与日期核对于${c}。`,
  holds: {
    q: "靠什么维持？", answer: (v, s, m) => `加上${s}，政府有${v}票。无论哪个党离开，都会不足${m}票。`,
    dealsH: "联盟协议", deals: (u) => `${u}加入的条件是立法保留对犹太经学院学生的豁免。主协议规定，在《基本法：兵役》通过之前，不得对预算进行最后表决。`,
    supportH: (r) => `${r}的选票`, support: (r) => `${r}投票支持政府但没有入阁，目前要求加入。`,
    abstainH: (j) => `${j}弃权`, abstain: (n, y, no) => `政府就职表决时，其${n}名议员弃权。如果他们投反对票，政府就会以${y}比${no}落败。`,
  },
  strains: { q: "哪里有裂痕？", answer: (u) => `在征兵以及婚姻和皈依问题上，${u}与执政联盟其他四党对立。` },
  next: { q: "接下来有哪些期限？", answer: (d) => `最重要的是预算期限：必须在${d}之前（含当日）通过。`, plain: "以下是法律、协议或媒体报道所定的最近日期。" },
  ends: {
    q: "什么可能使它终结？", answer: (m, b) => `要通过表决推翻政府，需要${m}名议员。内塔尼亚胡阵营有${b}名。`, noVote: "如果错过预算期限，则无需任何表决。",
    bloc: "内塔尼亚胡阵营", short: (n) => `还差${n}票`, needed: (m) => `需要${m}票`,
    budgetH: "预算逾期未过", budget: (d) => `如果2027年预算在${d}之前（含当日）未获通过，议会将依法解散并举行选举。`,
    voteH: "议会表决推翻", vote: (m) => `议员以${m}票可以解散议会，或让一个已指定总理人选的新政府上任。`,
    pmH: "总理离任", pm: "总理辞职或去世即视为整个政府辞职，随后开始组建新政府的谈判。",
    partnerH: "一个伙伴退出", partner: "不会自动产生后果。少数派政府可以继续执政，逐项法案争取选票。",
    noneH: "以上都没有发生", none: (d) => `如果议会任满全期，下届选举应于${d}举行。`,
  },
  links: { who: "谁在政府中", opposition: "谁在政府外", agreements: "逐条解读联盟协议", disputes: "逐一解释各项分歧", dates: "所有日期", timeline: "如何走到今天", ends: "政府终结的各种方式", builder: "尝试其他联盟组合", voters: "以色列人如何投票", votes: "议员与表决" },
};

export const GOVERNMENT_HOME: Record<Lang, GovernmentHomeText> = { en, he, ar, fa, de, fr, zh };
