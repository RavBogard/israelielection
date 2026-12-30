import type { Lang } from "./index";

/** The email signup and its confirmation page. The weekly summary itself is written in English, and every edition says so. */
export type SubscriptionText = {
  /** The page's title and its menu label. */
  title: string; intro: string; closed: string; email: string; submit: string; busy: string; sent: string; failed: string; invalid: string; limited: string; privacy: string;
  confirmTitle: string; confirmText: string; confirm: string; confirmed: string; badLink: string; again: string;
  mailSubject: string; mailBody: string; latest: string;
};
const copy: Record<Lang, SubscriptionText> = {
  en: {
    title: "The weekly summary by email", intro: "One email a week: what changed in Israel's government and Knesset, and what comes next.",
    closed: "Signup is not open yet. Until it is, the summary is on the news page.", email: "Email address", submit: "Sign me up", busy: "Working…",
    sent: "Check your inbox. You are signed up once you press the button in the email we just sent.", failed: "That did not go through. Please try again later.",
    invalid: "Enter a valid email address.", limited: "Too many signups right now. Please try again tomorrow.",
    privacy: "We use your address only for this email. Resend, the service that sends it, stores the address. Every email has an unsubscribe link.",
    confirmTitle: "Confirm your signup", confirmText: "Press the button to start receiving the weekly summary.", confirm: "Confirm my signup", confirmed: "You are signed up. The next summary will come to your inbox.",
    badLink: "This link is incomplete or has expired. Enter your address again to get a new one.", again: "Sign up again",
    mailSubject: "Confirm your signup to Israel Votes", mailBody: "Someone, we hope you, asked for the weekly summary from Israel Votes at this address. Press the button to confirm. If it was not you, ignore this email and nothing more will come.",
    latest: "News and the latest summary",
  },
  he: {
    title: "הסיכום השבועי בדוא״ל", intro: "דוא״ל אחד בשבוע, באנגלית: מה השתנה בממשלה ובכנסת, ומה צפוי בהמשך.",
    closed: "ההרשמה עדיין לא נפתחה. בינתיים הסיכום מתפרסם בעמוד החדשות.", email: "כתובת דוא״ל", submit: "הרשמה", busy: "רק רגע…",
    sent: "בדקו את תיבת הדוא״ל. ההרשמה תושלם בלחיצה על הכפתור בהודעה ששלחנו.", failed: "ההרשמה לא הושלמה. נסו שוב מאוחר יותר.",
    invalid: "הזינו כתובת דוא״ל תקינה.", limited: "יש כרגע יותר מדי הרשמות. נסו שוב מחר.",
    privacy: "הכתובת משמשת רק למשלוח הזה. היא נשמרת ב־Resend, השירות ששולח את ההודעות. בכל הודעה יש קישור להסרה.",
    confirmTitle: "אישור ההרשמה", confirmText: "לחצו על הכפתור כדי להתחיל לקבל את הסיכום השבועי.", confirm: "אישור ההרשמה", confirmed: "נרשמתם. הסיכום הבא יגיע לתיבת הדוא״ל שלכם.",
    badLink: "הקישור חלקי או שפג תוקפו. הזינו שוב את הכתובת כדי לקבל קישור חדש.", again: "הרשמה מחדש",
    mailSubject: "אישור ההרשמה ל־Israel Votes", mailBody: "מישהו, ואנחנו מקווים שאתם, ביקש לקבל לכתובת הזאת את הסיכום השבועי של Israel Votes. לחצו על הכפתור כדי לאשר. אם לא ביקשתם, התעלמו מההודעה ולא יישלח דבר נוסף.",
    latest: "חדשות והסיכום האחרון",
  },
  ar: {
    title: "الملخص الأسبوعي بالبريد الإلكتروني", intro: "رسالة واحدة في الأسبوع، بالإنجليزية: ما الذي تغيّر في الحكومة والكنيست، وما القادم.",
    closed: "لم يُفتح التسجيل بعد. وحتى ذلك الحين يُنشر الملخص في صفحة الأخبار.", email: "البريد الإلكتروني", submit: "التسجيل", busy: "لحظة…",
    sent: "تحقق من بريدك. يكتمل التسجيل عند الضغط على الزر في الرسالة التي أرسلناها للتو.", failed: "لم يكتمل التسجيل. حاول مرة أخرى لاحقًا.",
    invalid: "أدخل عنوان بريد إلكتروني صالحًا.", limited: "عدد التسجيلات كبير الآن. حاول مرة أخرى غدًا.",
    privacy: "نستخدم عنوانك لهذه الرسالة فقط. تحفظه خدمة Resend التي ترسل الرسائل. في كل رسالة رابط لإلغاء الاشتراك.",
    confirmTitle: "تأكيد التسجيل", confirmText: "اضغط على الزر لبدء تلقي الملخص الأسبوعي.", confirm: "تأكيد التسجيل", confirmed: "اكتمل تسجيلك. سيصلك الملخص التالي بالبريد.",
    badLink: "الرابط ناقص أو انتهت صلاحيته. أدخل عنوانك مرة أخرى للحصول على رابط جديد.", again: "التسجيل من جديد",
    mailSubject: "تأكيد التسجيل في Israel Votes", mailBody: "طلب شخص ما، ونأمل أنه أنت، تلقي الملخص الأسبوعي من Israel Votes على هذا العنوان. اضغط على الزر للتأكيد. إن لم تكن أنت، فتجاهل هذه الرسالة ولن يصلك شيء آخر.",
    latest: "الأخبار وأحدث ملخص",
  },
  fa: {
    title: "خلاصهٔ هفتگی با ایمیل", intro: "هفته‌ای یک ایمیل، به انگلیسی: چه چیزی در دولت و کنست تغییر کرد و چه در پیش است.",
    closed: "ثبت‌نام هنوز باز نشده است. تا آن زمان خلاصه در صفحهٔ خبرها منتشر می‌شود.", email: "نشانی ایمیل", submit: "ثبت‌نام", busy: "کمی صبر کنید…",
    sent: "صندوق ایمیل خود را ببینید. ثبت‌نام با فشردن دکمهٔ ایمیلی که همین حالا فرستادیم کامل می‌شود.", failed: "ثبت‌نام انجام نشد. بعداً دوباره امتحان کنید.",
    invalid: "یک نشانی ایمیل معتبر وارد کنید.", limited: "ثبت‌نام‌ها اکنون بیش از حد است. فردا دوباره امتحان کنید.",
    privacy: "نشانی شما فقط برای همین ایمیل به کار می‌رود. Resend، سرویس فرستندهٔ ایمیل‌ها، آن را نگه می‌دارد. هر ایمیل پیوند لغو اشتراک دارد.",
    confirmTitle: "تأیید ثبت‌نام", confirmText: "برای دریافت خلاصهٔ هفتگی دکمه را فشار دهید.", confirm: "تأیید ثبت‌نام", confirmed: "ثبت‌نام شما انجام شد. خلاصهٔ بعدی به ایمیل شما می‌رسد.",
    badLink: "این پیوند ناقص است یا مهلتش گذشته است. برای دریافت پیوند تازه، نشانی خود را دوباره وارد کنید.", again: "ثبت‌نام دوباره",
    mailSubject: "تأیید ثبت‌نام در Israel Votes", mailBody: "کسی، که امیدواریم خود شما باشید، درخواست کرده خلاصهٔ هفتگی Israel Votes به این نشانی فرستاده شود. برای تأیید دکمه را فشار دهید. اگر شما نبودید، این ایمیل را نادیده بگیرید؛ چیز دیگری فرستاده نمی‌شود.",
    latest: "خبرها و تازه‌ترین خلاصه",
  },
  de: {
    title: "Die Wochenübersicht per E-Mail", intro: "Eine E-Mail pro Woche, auf Englisch: was sich in Israels Regierung und Knesset geändert hat und was als Nächstes kommt.",
    closed: "Die Anmeldung ist noch nicht geöffnet. Bis dahin steht die Übersicht auf der Nachrichtenseite.", email: "E-Mail-Adresse", submit: "Anmelden", busy: "Einen Moment …",
    sent: "Bitte sehen Sie in Ihr Postfach. Die Anmeldung gilt, sobald Sie auf die Schaltfläche in der E-Mail klicken, die wir gerade geschickt haben.", failed: "Das hat nicht geklappt. Bitte versuchen Sie es später noch einmal.",
    invalid: "Geben Sie eine gültige E-Mail-Adresse ein.", limited: "Im Moment gibt es zu viele Anmeldungen. Bitte versuchen Sie es morgen noch einmal.",
    privacy: "Wir verwenden Ihre Adresse nur für diese E-Mail. Gespeichert wird sie bei Resend, dem Dienst, der sie verschickt. Jede E-Mail enthält einen Abmeldelink.",
    confirmTitle: "Anmeldung bestätigen", confirmText: "Klicken Sie auf die Schaltfläche, um die Wochenübersicht zu erhalten.", confirm: "Anmeldung bestätigen", confirmed: "Sie sind angemeldet. Die nächste Übersicht kommt in Ihr Postfach.",
    badLink: "Dieser Link ist unvollständig oder abgelaufen. Geben Sie Ihre Adresse noch einmal ein, um einen neuen zu erhalten.", again: "Neu anmelden",
    mailSubject: "Bestätigen Sie Ihre Anmeldung bei Israel Votes", mailBody: "Jemand, hoffentlich Sie, hat für diese Adresse die Wochenübersicht von Israel Votes bestellt. Klicken Sie zur Bestätigung auf die Schaltfläche. Wenn Sie es nicht waren, ignorieren Sie diese E-Mail; es folgt keine weitere.",
    latest: "Nachrichten und die neueste Übersicht",
  },
  fr: {
    title: "Le résumé de la semaine par e-mail", intro: "Un e-mail par semaine, en anglais : ce qui a changé au gouvernement et à la Knesset, et la suite.",
    closed: "L'inscription n'est pas encore ouverte. En attendant, le résumé est publié sur la page des actualités.", email: "Adresse e-mail", submit: "M'inscrire", busy: "Un instant…",
    sent: "Consultez votre boîte de réception. L'inscription prend effet quand vous appuyez sur le bouton de l'e-mail que nous venons d'envoyer.", failed: "L'inscription n'a pas abouti. Réessayez plus tard.",
    invalid: "Saisissez une adresse e-mail valide.", limited: "Trop d'inscriptions en ce moment. Réessayez demain.",
    privacy: "Votre adresse ne sert qu'à cet e-mail. Elle est conservée par Resend, le service qui l'envoie. Chaque e-mail contient un lien de désinscription.",
    confirmTitle: "Confirmer l'inscription", confirmText: "Appuyez sur le bouton pour recevoir le résumé de la semaine.", confirm: "Confirmer mon inscription", confirmed: "Vous êtes inscrit(e). Le prochain résumé arrivera dans votre boîte de réception.",
    badLink: "Ce lien est incomplet ou a expiré. Saisissez de nouveau votre adresse pour en recevoir un autre.", again: "Recommencer l'inscription",
    mailSubject: "Confirmez votre inscription à Israel Votes", mailBody: "Quelqu'un, vous sans doute, a demandé à recevoir à cette adresse le résumé hebdomadaire d'Israel Votes. Appuyez sur le bouton pour confirmer. Si ce n'était pas vous, ignorez cet e-mail : rien d'autre ne sera envoyé.",
    latest: "Actualités et dernier résumé",
  },
  zh: {
    title: "每周摘要邮件", intro: "每周一封英文邮件：以色列政府和议会有哪些变化，接下来会发生什么。",
    closed: "订阅尚未开放。在此之前，摘要发布在新闻页面。", email: "电子邮箱", submit: "订阅", busy: "请稍候…",
    sent: "请查看收件箱。点击我们刚发出的邮件中的按钮后，订阅才会生效。", failed: "提交未成功，请稍后再试。",
    invalid: "请输入有效的电子邮箱。", limited: "目前订阅人数过多，请明天再试。",
    privacy: "您的邮箱仅用于发送此邮件，由发送服务Resend保存。每封邮件都有退订链接。",
    confirmTitle: "确认订阅", confirmText: "点击按钮，开始接收每周摘要。", confirm: "确认订阅", confirmed: "订阅成功。下一期摘要将发送到您的邮箱。",
    badLink: "此链接不完整或已过期。请重新输入邮箱以获取新链接。", again: "重新订阅",
    mailSubject: "请确认订阅 Israel Votes", mailBody: "有人（希望是您）申请将 Israel Votes 每周摘要发送到此邮箱。请点击按钮确认。如果不是您本人，请忽略此邮件，我们不会再发送任何内容。",
    latest: "新闻与最新摘要",
  },
};
export const subscriptionText = (lang: Lang) => copy[lang];
