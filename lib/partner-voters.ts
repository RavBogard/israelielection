/** Which communities each partner's voters come from, and what the partner asked for and got (data/partner-voters.json). */
import data from "@/data/partner-voters.json";
import draft from "@/data/positions/haredi-draft.json";
import religion from "@/data/positions/religion-state.json";
import economy from "@/data/positions/economy.json";
import { agreements, docOf } from "./coalition-agreements";
import { finalResult } from "./final-result";
import { governmentInOffice } from "./government-in-office";

export const TOPICS = [
  { id: "draft", name: "The draft", href: "/issues/haredi-draft" },
  { id: "religion", name: "Religion and state", href: "/issues/religion-state" },
  { id: "budget", name: "The budget", href: "/issues/economy" },
] as const;
export type TopicId = (typeof TOPICS)[number]["id"];
const POSITIONS = { draft, religion, budget: economy };
type Raw = { asked: string | null; got: string | null; clause: string | null };
export type PartnerTopic = Raw & { id: TopicId; source: { name: string; url: string; date: string } | null; clauses: { label: string; url: string }[] };
export type Partner = { id: string; name: string; seats: number; share: number; inCoalition: boolean; topics: PartnerTopic[] };

export const clauseOf = (id: string) => agreements.clauses.find((c) => c.id === id)!;
/** "UTJ agreement 5(א)–(ב)", each with its Hebrew document. A mark after each Hebrew letter keeps it in reading order in English. */
export const clauseRefs = (id: string) => clauseOf(id).refs.map((r) => ({ label: `${docOf(r.doc).short} ${r.n.replace(/[\u05d0-\u05ea]+/g, "$&\u200e")}`, url: docOf(r.doc).url }));

export const partners: Partner[] = data.partners.map((p) => {
  const factions = governmentInOffice.factions.filter((f) => f.partyId === p.id && (f.role === "coalition" || f.role === "support"));
  return {
    id: p.id, name: p.name, seats: factions.reduce((n, f) => n + f.seats, 0), inCoalition: factions.some((f) => f.role === "coalition"),
    share: finalResult.lists.find((l) => l.id === p.id)!.votes / finalResult.valid,
    topics: TOPICS.map(({ id }) => {
      const t = (p.topics as Record<TopicId, Raw>)[id];
      const row = POSITIONS[id].rows.find((r) => r.party === p.id);
      return { id, ...t, source: t.asked && row?.url ? { name: row.source!, url: row.url, date: row.date! } : null, clauses: t.clause ? clauseRefs(t.clause) : [] };
    }),
  };
});
export const checked = data.checked;
export const communityClauses = (slug: string) => ((data.communities as Record<string, string[]>)[slug] ?? []).map((id) => ({ ...clauseOf(id), links: clauseRefs(id) }));
