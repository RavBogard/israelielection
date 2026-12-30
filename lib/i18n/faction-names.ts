import type { Lang } from "./index";

export const FACTION_NAMES: Record<string, Partial<Record<Lang, string>>> = {
  "yesh-atid": { he: "יש עתיד", ar: "يش عتيد", fa: "یش آتید", de: "Yesh Atid", fr: "Yesh Atid", zh: "Yesh Atid" },
  bennett: { he: "נפתלי בנט", ar: "نفتالي بينيت", fa: "نفتالی بنت", de: "Naftali Bennett", fr: "Naftali Bennett", zh: "纳夫塔利·贝内特" },
  // The party overlays carry the joint list's name; the two parties have sat apart since December 2026.
  rz: { he: "הציונות הדתית", ar: "الصهيونية الدينية", fa: "صهیونیسم مذهبی", de: "Religiöser Zionismus", fr: "Sionisme religieux", zh: "宗教犹太复国主义" },
  zehut: { he: "זהות", ar: "زهوت", fa: "زهوت", de: "Zehut", fr: "Zehut", zh: "Zehut" },
};

/** The factions' English names; one of these on a party means today's faction, not the list it ran on. */
const IDS: Record<string, string> = { "Yesh Atid": "yesh-atid", "Naftali Bennett": "bennett", "Religious Zionism": "rz", Zehut: "zehut" };
export const factionNameOf = (englishName: string | undefined, lang: Lang): string | undefined => (englishName && lang !== "en" ? FACTION_NAMES[IDS[englishName]]?.[lang] : undefined);
