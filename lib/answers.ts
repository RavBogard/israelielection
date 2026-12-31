/**
 * Short answers to the questions people type into a search box, shown on the page that holds the full answer. Names,
 * seats and dates are read from the site's own checked records, so an answer changes when its record does. English only.
 * Facts and law, no odds.
 */
import { budgetAhead } from "./builder-lead";
import { MAJORITY } from "./coalition";
import { finalResult } from "./final-result";
import { longDate } from "./format";
import { budgetDeadline, budgetElection, dissolvedOn, REGULAR_ELECTION } from "./government-endings";
import { governmentInOffice as g, seatsOf, type Faction, type GovSource } from "./government-in-office";
import { partiesData } from "./data";
import { currentElection } from "./political-record/elections";

export type Answer = { q: string; a: string; more?: { href: string; label: string }; sources: GovSource[] };
export type AnswerPage = "/government" | "/government/how-it-could-end" | "/results" | "/how-it-works/who-votes";

const day = (iso: string) => longDate(iso, "en");
const list = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}`);
const ONES = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve"];
const word = (n: number) => ONES[n] ?? String(n);
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);
const seated = (fs: Faction[]) => list(fs.map((f) => `${f.name} (${f.seats})`));
const bySeats = (role: Faction["role"]) => g.factions.filter((f) => f.role === role).sort((a, b) => b.seats - a.seats);
const exit = (id: string) => g.exits.find((x) => x.id === id)!;

function government(): Answer[] {
  const pmParty = g.factions.find((f) => f.leader === g.pm)!, inside = bySeats("coalition"), against = bySeats("opposition"), support = bySeats("support");
  const total = seatsOf("coalition"), first = against[0];
  return [
    { q: "Who is Israel's prime minister?", a: `${g.pm}, the leader of ${pmParty.name}, was sworn in on ${day(g.sworn)}, after the election of ${day(g.electionId === currentElection().id ? currentElection().electionDay : finalResult.election)}.`, sources: [g.vote.source] },
    { q: "Which parties are in Israel's coalition?", a: `${cap(word(inside.length))} parties with ${total} of the 120 Knesset seats: ${seated(inside)}.${support.length ? ` ${list(support.map((f) => f.name))} voted for the government but ${support.length > 1 ? "are" : "is"} not in the coalition.` : ""}`, more: { href: "/parties", label: "All the parties" }, sources: g.factionsSources.slice(0, 2) },
    ...(total < MAJORITY ? [{ q: "How can it govern without a majority?", a: `Most votes in the Knesset need more members for than against, not ${MAJORITY}. The government won its first vote ${g.vote.for} to ${g.vote.against}, with ${g.vote.abstained} abstaining. Removing it takes ${MAJORITY} members who agree on a replacement.`, more: { href: "/how-it-works/minority-government", label: "How a minority government works" }, sources: [g.vote.source, exit("replace").sources[0]] }] : []),
    { q: "Who is in the opposition?", a: `${seated(against)}. The largest party there is ${first.name}, led by ${first.leader}.`, more: { href: "/opposition", label: "The opposition's camps" }, sources: g.factionsSources.slice(0, 2) },
  ];
}

function endings(today: string): Answer[] {
  const ahead = budgetAhead(today), budget = exit("budget"), partner = exit("partner"), replace = exit("replace");
  return [
    { q: "When is Israel's next election?", a: `By ${day(REGULAR_ELECTION)}, the regular date set by law. ${ahead ? `It comes much sooner if the 2027 budget has not passed by ${day(budgetDeadline)}: we calculate ${day(budgetElection)}.` : "It comes sooner if the Knesset dissolves before then."}`, sources: [budget.sources.at(-1)!] },
    ...(ahead ? [{ q: "What happens if the budget does not pass?", a: `The Knesset dissolves by law on ${day(dissolvedOn)} and an election follows. Nobody has to vote for it. The budget itself needs more votes for than against, not ${MAJORITY}.`, more: { href: "/coalition-builder", label: "Try the votes" }, sources: budget.sources }] : []),
    { q: "Can the Knesset vote the government out?", a: `Only if ${MAJORITY} of its 120 members back a named alternative in the same motion. The Knesset can also pass a law to dissolve itself, which takes ${MAJORITY} votes and leads to an election.`, sources: [replace.sources[0], exit("dissolve").sources[0]] },
    { q: "Does the government fall if a party quits?", a: "Not by itself. A minority government can stay in office after losing a partner, but it then needs more votes from outside to win major votes.", more: { href: "/how-it-works/minority-government", label: "How a minority government works" }, sources: partner.sources },
  ];
}

function results(): Answer[] {
  const seats = finalResult.lists.filter((l) => l.seats > 0).sort((a, b) => b.seats - a.seats), name = (id: string) => partiesData.parties.find((p) => p.id === id)!.name;
  const [first, second] = seats, src = finalResult.approval.source;
  return [
    { q: "Who won Israel's 2026 election?", a: `${name(first.id)} won the most seats, ${first.seats}, and ${name(second.id)} came second with ${second.seats}. No party or bloc reached the ${MAJORITY} seats that make a majority. ${g.pm} formed the government that took office on ${day(g.sworn)}.`, more: { href: "/government", label: "The government in office" }, sources: [src, g.vote.source] },
    { q: "How many parties are in the Knesset?", a: `${cap(word(seats.length))} lists won seats on ${day(finalResult.election)}. Some have split since, and ${g.factions.length} factions sit there now, one member sitting alone counted as one.`, more: { href: "/parties", label: "The parties today" }, sources: [src, ...g.factionsSources.slice(0, 1)] },
  ];
}

/** The rules are the ones content/guides/who-votes.mdx explains and sources; change both together. */
const AGENCY = { name: "Inter-Agency Task Force on Israeli Arab Issues", date: null, url: "https://www.acitaskforce.org/wp-content/uploads/2022/08/Arab-Palestinian-Citizenship-and-Residency-2025.pdf" };
const whoVotes: Answer[] = [
  { q: "Can Palestinians vote in Israeli elections?", a: "Those who are citizens of Israel can, on the same terms as Jewish citizens. Palestinians in the West Bank and Gaza who are not Israeli citizens cannot. Most Palestinians in East Jerusalem are permanent residents, who can vote for the city council but not for the Knesset.", more: { href: "/communities/palestinian-citizens", label: "Palestinian citizens of Israel" }, sources: [AGENCY] },
  { q: "Can Israelis abroad vote?", a: "Most have to come home to do it. There is no vote by mail, and the polling stations at Israeli missions are open only to diplomats, other officials posted abroad and emissaries of national institutions, with their families.", more: { href: "/how-it-works/voting", label: "How Israelis vote" }, sources: [{ name: "Ynet", date: "2026-08-29", url: "https://www.ynetnews.com/article/sjljnsl00zg" }] },
];

/** The answers a page shows on a day. The ones about the government stop once its record belongs to an earlier election. */
export function answersFor(page: AnswerPage, today: string): Answer[] {
  if (page === "/how-it-works/who-votes") return whoVotes;
  if (g.electionId !== currentElection().id) return [];
  return page === "/government" ? government() : page === "/results" ? results() : endings(today);
}
