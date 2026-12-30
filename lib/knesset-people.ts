/**
 * The person behind a member page (/parliament/<slug>): the address, the name in an edition, and the offices and
 * committee seats held now. Everyone who has sat in this Knesset has a page, so that a minister who gives up the seat
 * keeps the address.
 */
import { committeeName, ministryName, OFFICE_WORDS } from "./i18n/knesset-posts";
import type { Lang } from "./i18n";
import { PAGES, pageText } from "./i18n/page-text";
import { personName } from "./i18n/standing-home";
import { members, type Member } from "./knesset";
import { posts, type OfficeRole, type SeatRole } from "./knesset-posts";

const plain = (name: string) => name.normalize("NFKD").replace(/[\p{M}'’]/gu, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
/** The address: the English name, or the Knesset's id until a newcomer has one. `slug` in the data keeps an address when the English spelling changes. */
export const slugOf = (m: Member): string => m.slug ?? (plain(m.name) || String(m.id));
export const memberPath = (m: Member) => `/parliament/${slugOf(m)}`;
const bySlug = new Map(members.map((m) => [slugOf(m), m]));
/** By address, or by the Knesset's id, which always works and redirects to the address. */
export const findMember = (key: string): Member | undefined => bySlug.get(key) ?? members.find((m) => String(m.id) === key);

export type Named = { name: string; he: string };
/** A name as an edition writes it; `latin` when the edition has no form of its own and shows the English one. */
export function nameIn(p: Named, lang: Lang): { text: string; lang?: "en" } {
  if (lang === "he") return { text: p.he };
  if (lang === "en") return { text: p.name };
  const known = personName(p.name, lang), own = known === p.name ? PAGES[lang][p.name] ?? p.name : known;
  return own === p.name ? { text: own, lang: "en" } : { text: own };
}

export type Minister = Named & { id: number; faction: string | null; member: Member | null };
export function personOf(id: number): Minister {
  const m = members.find((x) => x.id === id);
  if (m) return { ...m, member: m };
  const p = posts.people.find((x) => x.id === id)!;
  return { ...p, member: null };
}

/** An office as this site prints it: the ministry's name, or the office's own where it is not a ministry. */
export type Office = { key: string; role: OfficeRole; text: { text: string; lang?: "he" }; kind: string | null };
export function officesOf(id: number, lang: Lang): Office[] {
  const t = pageText(lang);
  return posts.offices.filter((o) => o.person === id).map((o) => {
    const own = OFFICE_WORDS[o.role];
    return own
      ? { key: `${o.role}${o.ministry}`, role: o.role, text: { text: t(own) }, kind: null }
      : { key: `${o.role}${o.ministry}`, role: o.role, text: ministryName(o.ministry, lang), kind: t(o.role === "deputy" ? "Deputy minister" : "Minister") };
  });
}

const RANK: readonly SeatRole[] = ["chair", "member", "substitute", "observer"];
export const committeesOf = (id: number, lang: Lang) =>
  posts.seats.filter((s) => s.member === id).sort((a, b) => RANK.indexOf(a.role) - RANK.indexOf(b.role) || a.committee - b.committee).map((s) => ({ ...s, name: committeeName(s.committee, lang) }));

/** The ministers and deputies by ministry, the prime minister's first. */
const ORDER = [1479, 1490, 1493, 1487, 1491, 1496, 1501, 1480, 1489, 1488, 1497, 1500, 1482, 1481, 1499, 1492, 1486, 1485, 1495, 1484, 1498, 1494, 1483, 1502, 1507];
const rank = (id: number) => (ORDER.indexOf(id) + 1 || ORDER.length + 1);
const TITLES: readonly OfficeRole[] = ["alternatePm", "actingPm", "deputyPm"];
const titleOf = (person: number) => TITLES.find((r) => posts.offices.some((o) => o.person === person && o.role === r));
/** Does this person head a ministry other than the given one? */
const ministryOf = (person: number, not: number) => posts.offices.some((o) => o.person === person && o.role === "minister" && o.ministry !== not);
export type MinistryRow = { id: number; ministers: { person: Minister; role: OfficeRole }[]; deputies: Minister[] };
export function cabinet(): MinistryRow[] {
  return [...posts.ministries].sort((a, b) => rank(a.id) - rank(b.id)).map(({ id }) => {
    const here = posts.offices.filter((o) => o.ministry === id), heads = here.filter((o) => o.role !== "deputy");
    // One person can hold two titles in the prime minister's office; the higher one stands for both.
    // An acting or deputy prime minister who runs another ministry is listed there, with the title.
    const seen = new Map<number, OfficeRole>();
    for (const role of ["pm", "alternatePm", "actingPm", "deputyPm", "minister"] as const) for (const o of heads) if (o.role === role && !seen.has(o.person) && !(TITLES.includes(role) && ministryOf(o.person, o.ministry))) seen.set(o.person, role);
    return { id, ministers: [...seen].map(([p, role]) => ({ person: personOf(p), role: role === "minister" ? titleOf(p) ?? role : role })), deputies: here.filter((o) => o.role === "deputy").map((o) => personOf(o.person)) };
  });
}
export const ministerIds = () => new Set(posts.offices.filter((o) => o.role !== "deputy").map((o) => o.person));
export const deputyIds = () => new Set(posts.offices.filter((o) => o.role === "deputy").map((o) => o.person));
