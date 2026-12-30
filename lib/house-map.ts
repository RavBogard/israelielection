import { factionName } from "@/components/gov-graphics/names";
import type { HouseMap } from "@/components/PartyMap";
import final from "@/data/final-result.json";
import { parties } from "./data";
import { governmentInOffice as g, ROLES, seatsOf } from "./government-in-office";
import { locale, type Lang } from "./i18n";
import { GOV_GRAPHICS } from "./i18n/gov-graphics";
import { partyText } from "./i18n/overlay-text";

const WORDS: Record<Lang, { intro: (n: string) => string; note: string }> = {
  en: { intro: (n) => `The ${n} factions in the Knesset, grouped by what each does for the government.`, note: "Each area is a faction's seats in today's Knesset. The groups follow the vote that swore the government in. A faction that left its list opens the profile of the list it was elected on." },
  he: { intro: (n) => `${n} הסיעות בכנסת, לפי תפקידן מול הממשלה.`, note: "השטח הוא מספר המנדטים של הסיעה בכנסת היום. החלוקה לפי ההצבעה שבה הושבעה הממשלה. סיעה שפרשה מרשימתה פותחת את הפרופיל של הרשימה שבה נבחרה." },
  ar: { intro: (n) => `كتل الكنيست وعددها ${n}، مجمّعة بحسب دور كل منها تجاه الحكومة.`, note: "المساحة هي مقاعد الكتلة في الكنيست اليوم. التجميع بحسب التصويت الذي نُصّبت به الحكومة. الكتلة التي انفصلت عن قائمتها تفتح ملف القائمة التي انتُخبت ضمنها." },
  fa: { intro: (n) => `${n} فراکسیون کنست، بر پایهٔ نقش هر یک در برابر دولت.`, note: "مساحت، کرسی‌های هر فراکسیون در کنست امروز است. گروه‌بندی بر پایهٔ رأیی است که دولت با آن سوگند خورد. فراکسیونی که از فهرست خود جدا شده، نمایهٔ همان فهرست انتخاباتی را باز می‌کند." },
  de: { intro: (n) => `Die ${n} Fraktionen der Knesset, geordnet nach ihrer Rolle für die Regierung.`, note: "Jede Fläche zeigt die Sitze einer Fraktion in der heutigen Knesset. Die Gruppen folgen der Abstimmung, mit der die Regierung vereidigt wurde. Eine abgespaltene Fraktion öffnet das Profil der Liste, auf der sie gewählt wurde." },
  fr: { intro: (n) => `Les ${n} groupes de la Knesset, selon leur rôle vis-à-vis du gouvernement.`, note: "Chaque surface représente les sièges d'un groupe dans la Knesset actuelle. Les groupes suivent le vote d'investiture du gouvernement. Un groupe qui a quitté sa liste ouvre le profil de la liste sur laquelle il a été élu." },
  zh: { intro: (n) => `议会现有 ${n} 个党团，按各自对政府的作用分组。`, note: "面积为各党团在当前议会中的席位。分组依据政府宣誓就职时的表决。脱离原名单的党团会打开其当选名单的资料页。" },
};

/** Today's Knesset for the party map, in an edition's words. */
export function houseMap(lang: Lang): HouseMap {
  const t = GOV_GRAPHICS[lang];
  return {
    groups: ROLES.map((id) => ({ id, label: t.roles[id], seats: seatsOf(id) })),
    factions: g.factions.map((f) => {
      const list = parties.find((p) => p.id === (f.partyId ?? f.id));
      // An edition's leader name belongs to the list, so it is used only where the faction has the same leader.
      const leader = lang === "en" ? f.leader : list?.leader.startsWith(f.leader) ? partyText(list, "leader", lang).text : "";
      return { id: f.id, list: f.partyId ?? f.id, group: f.role, seats: f.seats, name: factionName(f.id, lang), leader: leader === f.name ? "" : leader };
    }),
    intro: WORDS[lang].intro(g.factions.length.toLocaleString(locale(lang))), note: WORDS[lang].note, seats: t.seats,
    below: final.lists.filter((l) => l.seats === 0).map((l) => ({ id: l.id, share: (l.votes / final.valid).toLocaleString(locale(lang), { style: "percent", minimumFractionDigits: 2 }) })),
  };
}
