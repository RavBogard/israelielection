// The check an automatic weekly edition has to pass before it is shown (docs/weekly-edition.md). An edition nobody
// approved by hand carries `checked`, the day its facts were read again at their sources. holds() lists every reason to
// keep it back: build-briefings-index.mjs leaves a held edition off the site, and lib/weekly-gate.test.ts fails on it.
// It can prove that the votes match the record and that each figure is in a quotation. It cannot open the sources: that
// is the writer's second reading.
//   node scripts/weekly-gate.mjs data/weekly/2027-01-07.json
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const DAY = 86_400_000, at = (d) => Date.parse(`${d}T00:00:00Z`);
const isDay = (d) => /^\d{4}-\d\d-\d\d$/.test(d ?? "") && new Date(at(d)).toISOString().slice(0, 10) === d;
/** One of these is enough alone, because it is the record itself. Any other fact needs two outlets. */
const RECORD = ["gov.il"];
const host = (url) => { try { const u = new URL(url); return u.protocol === "https:" ? u.hostname.replace(/^(www|m|amp|en|he|heb|hebrew|main|fs)\./, "") : ""; } catch { return ""; } };
const isRecord = (h) => RECORD.some((r) => h === r || h.endsWith(`.${r}`));
/** True of every week, so they need no quotation. */
const STANDING = new Set([61, 120]);
const WORDS = Object.fromEntries("three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" ").map((w, i) => [w, i + 3]));
Object.assign(WORDS, Object.fromEntries("twenty thirty forty fifty sixty seventy eighty ninety".split(" ").map((w, i) => [w, (i + 2) * 10])));
const MONTH = "(?:January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sept?|Oct|Nov|Dec)\\.?";
/** The figures in a text, in digits or in words. "One" and "two" are left out: they are rarely a count. */
export const figures = (text) => {
  const t = text.replace(/(\d),(?=\d{3})/g, "$1");
  return new Set([...[...t.matchAll(/\d+(?:\.\d+)?/g)].map((m) => Number(m[0])), ...[...t.toLowerCase().matchAll(/[a-z]+(?:-[a-z]+)?/g)].flatMap(([w]) => {
    const [a, b] = w.split("-"), units = { one: 1, two: 2, ...WORDS };
    return b && WORDS[a] >= 20 && units[b] < 10 ? [WORDS[a] + units[b]] : [a, b].flatMap((x) => (Object.hasOwn(WORDS, x ?? "") ? [WORDS[x]] : []));
  })]);
};
const FORECAST = /\b(?:(?:un)?likely|probabl[ey]|probability|odds|chances? (?:of|that|to|are|is)|forecasts?|predict\w*|(?:is|are|was|were) (?:expected|poised|bound|headed) (?:to|for)|will (?:almost )?(?:certainly|surely|definitely)|inevitabl[ey]|doomed)\b/i;

/** @returns {string[]} why the edition is held back; empty when it may be shown. */
export function holds(w, record, members) {
  const out = [], no = (ok, why) => { if (!ok) out.push(why); };
  const items = (w.sections ?? []).flatMap((s) => s.items ?? []);
  no(isDay(w.date) && isDay(w.from) && isDay(w.to), "date, from and to must be real days");
  if (out.length) return out;
  no(w.checked === w.date, `the facts were last checked ${w.checked ?? "never"}, not on the day of the edition`);
  no(w.from <= w.to && w.to <= w.date && at(w.date) - at(w.to) <= DAY && at(w.to) - at(w.from) <= 7 * DAY, "it must cover at most eight days, ending on its date or the day before");
  no(w.title && w.lede && w.question?.trim().endsWith("?") && w.next, "it needs a title, a lede, a next date and a question");
  no(items.length >= 1 && items.length <= 3, "it needs one to three items");
  no(record.checked >= w.to, `the vote record was last read ${record.checked}, before the week ended`);

  // The votes: each is in the week, and each figure told about it is counted again from the record.
  // The record moves on (members change party, late votes come in), so an edition already out is not judged by it again.
  const fresh = at(record.checked) - at(w.date) <= DAY;
  const faction = new Map(members.members.map((m) => [m.id, m.faction]));
  const inWeek = record.votes.filter((v) => v.at.slice(0, 10) >= w.from && v.at.slice(0, 10) <= w.to);
  no(!fresh || !inWeek.length || w.seats?.length, `the record has ${inWeek.length} votes this week, and the edition shows none`);
  const told = new Set(STANDING);
  for (const s of w.seats ?? []) {
    const v = inWeek.find((x) => Number(x.id) === s.vote);
    if (!v) { out.push(`vote ${s.vote} is not in this week's record`); continue; }
    const own = new Set([...STANDING, v.for.length, v.against.length]);
    for (const c of s.counts ?? []) {
      const from = inWeek.find((x) => Number(x.id) === (c.vote ?? s.vote)), got = from?.[c.side]?.filter((id) => !c.parties || c.parties.includes(faction.get(id))).length;
      no(!fresh || got === c.n, `vote ${c.vote ?? s.vote}: ${c.n} ${c.side}${c.parties ? ` from ${c.parties.join(", ")}` : ""} should be ${got ?? "nothing: no such vote"}`);
      if (!fresh || got === c.n) own.add(c.n);
    }
    for (const n of figures(`${s.title} ${s.text}`)) no(own.has(n), `vote ${s.vote}: ${n} is not a count from the record`);
    for (const n of own) told.add(n);
  }

  // Every other fact: two independent outlets or an official record, each read that day, with the words that say it.
  const claims = [...items.map((i, k) => ({ at: `item ${k + 1}`, text: i.text ?? "", sources: i.sources })), ...(w.next ? [{ at: "the next date", text: `${w.next.title} ${w.next.text}`, sources: w.next.sources }] : [])];
  for (const c of claims) {
    const list = c.sources ?? [], hosts = new Set(list.map((s) => host(s.url)));
    no(!hosts.has(""), `${c.at}: a source has no https address`);
    no(hosts.size >= 2 || [...hosts].some(isRecord), `${c.at}: it needs two different outlets, or one official record`);
    no(list.some((s) => s.date >= w.from) || c.at === "the next date", `${c.at}: no source is from this week`);
    const quoted = new Set(STANDING);
    for (const s of list) {
      no(s.name && isDay(s.date) && s.date <= w.date, `${c.at}: ${s.url} needs a name and its real date`);
      no(s.read === w.date, `${c.at}: ${s.url} was not read again on the day of the edition`);
      no(s.says?.trim().length >= 20 && s.says.length <= 300, `${c.at}: ${s.url} needs the words that say it, 20 to 300 characters`);
      for (const n of figures(s.says ?? "")) quoted.add(n);
    }
    // A day of the month is taken from the sources' own dates and the week, as well as from the quotations.
    const days = new Set([w.from, w.to, w.next?.date, ...list.map((s) => s.date)].filter(isDay).map((d) => Number(d.slice(8))));
    const bare = c.text.replace(new RegExp(`(${MONTH} )(\\d{1,2})\\b`, "g"), (m, month, d) => (days.has(Number(d)) ? month : m));
    for (const n of figures(bare)) no(quoted.has(n) || told.has(n) && c.at !== "the next date", `${c.at}: ${n} is not in any of its quotations`);
    for (const n of quoted) told.add(n);
  }
  if (w.next) no(isDay(w.next.date) && w.next.date > w.to, "the next date must come after the week");
  for (const [name, text] of [["the title", w.title], ["the lede", w.lede], ["the question", w.question]]) for (const n of figures(text ?? "")) no(told.has(n), `${name}: ${n} is nowhere else in the edition`);

  const words = [w.title, w.lede, w.question, w.next?.title, w.next?.text, ...(w.seats ?? []).flatMap((s) => [s.title, s.text]), ...items.map((i) => i.text)].filter(Boolean).join("\n");
  const guess = words.match(FORECAST);
  no(!guess, `"${guess?.[0]}" reads as a forecast`);
  no(!/\bhall\b|—/i.test(words), "it uses “hall” or a long dash");
  return out;
}

export const load = () => ["votes", "members"].map((k) => JSON.parse(readFileSync(new URL(`../data/knesset-${k}.json`, import.meta.url), "utf8")));

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const why = holds(JSON.parse(readFileSync(process.argv[2], "utf8")), ...load());
  console.log(why.length ? `HELD BACK\n${why.map((x) => `- ${x}`).join("\n")}` : "Every check passed.");
  process.exit(why.length ? 1 : 0);
}
