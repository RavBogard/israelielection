/**
 * What happened to the 2026 lists after the election, added to the histories of data/party-history.json. It is kept
 * apart so that the file's reviewed translations stay in force. Checked against data/party-roles.json and data/timeline-26.json.
 */
import type { Lang } from "./i18n";
import type { HistoryEvent, PartyHistory } from "./party-history";

type Words = Pick<HistoryEvent, "inputs" | "output" | "text">;
type Since = Omit<HistoryEvent, "inputs" | "output" | "text" | "date"> & { list: string; words: Record<Lang, Words> };
const DATE: Record<Lang, string> = { en: "2026, December", he: "2026, דצמבר", ar: "2026، كانون الأول", fa: "2026، دسامبر", de: "2026, Dezember", fr: "2026, décembre", zh: "2026，12 月" };

const SINCE: Since[] = [
  { list: "byachad", kind: "split", sources: ["byachad-split"], words: {
    en: { inputs: ["B'Yachad's 12 Knesset members"], output: "Yesh Atid, six members in Yashar!, and Bennett alone", text: "After the election six members joined Yashar!, and Yesh Atid's five became a separate faction. Naftali Bennett sits by himself." },
    he: { inputs: ["12 חברי הכנסת של ביחד"], output: "יש עתיד, שישה חברים בישר! ובנט לבדו", text: "אחרי הבחירות הצטרפו שישה חברים לישר!, וחמשת חברי יש עתיד היו לסיעה נפרדת. נפתלי בנט יושב לבדו." },
    ar: { inputs: ["أعضاء بياحد الاثنا عشر في الكنيست"], output: "يش عتيد، وستة أعضاء في يشار!، وبينيت وحده", text: "بعد الانتخابات انضم ستة أعضاء إلى يشار!، وصار أعضاء يش عتيد الخمسة كتلة مستقلة. ويجلس نفتالي بينيت وحده." },
    fa: { inputs: ["12 نمایندهٔ بیاحد در کنست"], output: "یش آتید، شش نماینده در یاشار! و بنت به‌تنهایی", text: "پس از انتخابات شش نماینده به یاشار! پیوستند و پنج نمایندهٔ یش آتید فراکسیونی جداگانه شدند. نفتالی بنت تنها نشسته است." },
    de: { inputs: ["Die 12 Abgeordneten von B'Yachad"], output: "Yesh Atid, sechs Abgeordnete bei Yashar! und Bennett allein", text: "Nach der Wahl traten sechs Abgeordnete Yashar! bei, und die fünf von Yesh Atid wurden eine eigene Fraktion. Naftali Bennett sitzt allein." },
    fr: { inputs: ["Les 12 députés de B'Yachad"], output: "Yesh Atid, six députés à Yashar ! et Bennett seul", text: "Après l'élection, six députés ont rejoint Yashar ! et les cinq de Yesh Atid ont formé un groupe distinct. Naftali Bennett siège seul." },
    zh: { inputs: ["B'Yachad 的 12 名议员"], output: "Yesh Atid、加入亚沙尔！的六名议员，以及单独一人的贝内特", text: "选举后，六名议员加入亚沙尔！，Yesh Atid 的五名议员成为独立党团。纳夫塔利·贝内特单独列席。" },
  } },
  { list: "rz", kind: "split", sources: ["factions-dec"], words: {
    en: { inputs: ["Religious Zionism–Zehut's six Knesset members"], output: "Religious Zionism and Zehut", text: "On December 2 Zehut became a faction of one. Bezalel Smotrich's Religious Zionism keeps the other five." },
    he: { inputs: ["ששת חברי הכנסת של הציונות הדתית–זהות"], output: "הציונות הדתית וזהות", text: "ב־2 בדצמבר הייתה זהות לסיעת יחיד. חמשת האחרים נשארו בציונות הדתית של בצלאל סמוטריץ'." },
    ar: { inputs: ["أعضاء الصهيونية الدينية–زهوت الستة في الكنيست"], output: "الصهيونية الدينية وزهوت", text: "في 2 كانون الأول صارت زهوت كتلة من عضو واحد. وبقي الخمسة الآخرون في الصهيونية الدينية بزعامة بتسلئيل سموتريتش." },
    fa: { inputs: ["شش نمایندهٔ صهیونیسم دینی–زهوت در کنست"], output: "صهیونیسم دینی و زهوت", text: "در 2 دسامبر زهوت فراکسیونی یک‌نفره شد. پنج نمایندهٔ دیگر در صهیونیسم دینی به رهبری بتسلئل اسموتریچ ماندند." },
    de: { inputs: ["Die sechs Abgeordneten von Religiöser Zionismus–Zehut"], output: "Religiöser Zionismus und Zehut", text: "Am 2. Dezember wurde Zehut eine Ein-Personen-Fraktion. Die fünf anderen bleiben bei Bezalel Smotrichs Religiösem Zionismus." },
    fr: { inputs: ["Les six députés de Sionisme religieux–Zehut"], output: "Sionisme religieux et Zehut", text: "Le 2 décembre, Zehut est devenu un groupe d'un seul membre. Les cinq autres restent au Sionisme religieux de Bezalel Smotrich." },
    zh: { inputs: ["宗教犹太复国主义–Zehut 的六名议员"], output: "宗教犹太复国主义与 Zehut", text: "12 月 2 日，Zehut 成为仅一人的党团。其余五人留在贝扎莱尔·斯莫特里赫领导的宗教犹太复国主义。" },
  } },
];

export const SINCE_SOURCES = {
  "byachad-split": { name: "Times of Israel, B'Yachad members join Yashar!", url: "https://www.timesofisrael.com/all-six-members-of-bennetts-byachad-to-join-yashar-bringing-it-even-with-likud/", date: "2026-12-06" },
  "factions-dec": { name: "Jerusalem Post, Knesset factions", url: "https://www.jpost.com/israel-news/politics-and-diplomacy/article-916920", date: "2026-12-03" },
};

/** The histories with the changes since the election at the end of each list's events, in the language the histories are in. */
export const withSince = (rows: PartyHistory[], lang: Lang): PartyHistory[] =>
  rows.map((h) => ({ ...h, events: [...h.events, ...SINCE.filter((s) => s.list === h.id).map(({ kind, sources, words }) => ({ date: DATE[lang], kind, sources, ...words[lang] }))] }));
