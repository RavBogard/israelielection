/**
 * Names of ministries, offices and committees. English is worded here by the Knesset's id and the other editions
 * translate it (lib/i18n/pages). A ministry or committee nobody has worded yet shows its
 * official Hebrew name everywhere, as new votes do.
 */
import { posts, type HouseRole, type OfficeRole, type SeatRole } from "@/lib/knesset-posts";
import type { Lang } from "./index";
import { pageText } from "./page-text";

export const MINISTRIES: Record<number, string> = {
  1479: "Prime Minister's Office", 1480: "Education", 1481: "Energy and infrastructure", 1482: "Economy and industry", 1483: "Heritage, national resilience and social cohesion", 1484: "Innovation, science and technology",
  1485: "Agriculture and food security", 1486: "Directorates and settlement", 1487: "Finance", 1488: "Transportation and road safety", 1489: "Health", 1490: "Defense", 1491: "Justice", 1492: "Aliyah, integration and Diaspora",
  1493: "Foreign affairs", 1494: "Tourism", 1495: "Environmental protection", 1496: "Public security", 1497: "Labor and welfare", 1498: "Culture and sports", 1499: "Communications", 1500: "Housing and construction",
  1501: "Interior", 1502: "Religious services", 1507: "Liaison between the government and the Knesset",
};
export const COMMITTEES: Record<number, string> = {
  4289: "Foreign Affairs and Defense Committee", 4290: "Finance Committee", 4291: "Joint Committee on the Defense Budget", 4292: "Subcommittee on Intelligence and Secret Services", 4296: "Economic Affairs Committee", 4304: "Health Committee",
  4305: "Constitution, Law and Justice Committee", 4306: "Education, Culture and Sports Committee", 4308: "House Committee", 4310: "Special Committee for the Rights of the Child", 4314: "Labor and Welfare Committee",
  4315: "Immigration, Absorption and Diaspora Affairs Committee", 4316: "Interior and Environmental Protection Committee", 4317: "National Security Committee", 4319: "State Control Committee", 4320: "Committee on the Fund for Israel's Citizens",
  4321: "Committee on the Status of Women and Gender Equality", 4324: "Joint Finance and Foreign Affairs and Defense Committee for the Defense Budget", 4325: "Joint House and Finance Committee for the Knesset Budget",
};
/** Offices that are a title rather than a ministry. */
export const OFFICE_WORDS: Partial<Record<OfficeRole, string>> = { pm: "Prime minister", alternatePm: "Alternate prime minister", actingPm: "Acting prime minister", deputyPm: "Deputy prime minister" };
export const HOUSE_WORDS: Record<HouseRole, string> = { speaker: "Knesset speaker", deputySpeaker: "Deputy speaker", oppositionLeader: "Opposition leader", coalitionChair: "Coalition chair", factionChair: "Faction chair" };
export const SEAT_WORDS: Record<SeatRole, string> = { chair: "Chair", member: "Member", substitute: "Substitute", observer: "Observer" };

export type Label = { text: string; lang?: "he" };
function label(english: string | undefined, he: string, lang: Lang): Label {
  return english ? { text: pageText(lang)(english) } : lang === "he" ? { text: he } : { text: he, lang: "he" };
}
export const ministryName = (id: number, lang: Lang): Label => label(MINISTRIES[id], posts.ministries.find((m) => m.id === id)?.he ?? "", lang);
export const committeeName = (id: number, lang: Lang): Label => label(COMMITTEES[id], posts.committees.find((c) => c.id === id)?.he ?? "", lang);
