"use client";
import { CURRENT_LIST_NAMES } from "@/lib/votemap-visual";
import { CAMP_LETTERS } from "@/lib/camps";
import { currentElection } from "@/lib/political-record/elections";
import results from "@/data/results.json";
import { comma, textFrom } from "@/lib/i18n/page-text-client";
import { Bars, percent, SideKey, type Words } from "./SideBars";
import { NO_ROLE, ROLE, SIDES_NOTE } from "./side-words";
import { useTowns } from "./useTowns";

const letters = Object.fromEntries(Object.entries(results.letters).map(([l, id]) => [id, l]));
const roleOf = (id: string) => {
  const side = (Object.entries(CAMP_LETTERS[currentElection().electionDay]) as [keyof typeof ROLE, readonly string[]][]).find(([, ls]) => ls.includes(letters[id]));
  return side ? ROLE[side[0]] : NO_ROLE;
};

export default function CommunitySides({ slug, dict = {}, lang = "en" }: { slug: string } & Words) {
  const t = textFrom(dict), sep = comma(lang);
  const data = useTowns();
  const g = data?.state === "ready" ? data.groups.find((x) => x.slug === slug) : undefined;
  if (!g) return <p className="fig-note" role="status">{t(data ? "The town results are not available right now." : "Loading the town results.")}</p>;
  return (
    <figure className="gv-fig">
      <SideKey dict={dict} />
      <Bars g={g} dict={dict} lang={lang} />
      <p className="gv-lists">{t("Largest lists in 2026:")} {g.top.map((l, i) => <span key={l.id}>{i > 0 && (lang === "zh" ? "；" : lang === "ar" || lang === "fa" ? "؛ " : "; ")}<b>{t(CURRENT_LIST_NAMES[l.id] ?? l.id)} {percent(l.share, lang)}</b>{sep}{t(roleOf(l.id))}</span>)}{lang === "zh" ? "。" : "."}</p>
      <p className="fig-note">{t(SIDES_NOTE, g.towns.length, g.towns.map((x) => t(x)).join(sep))}</p>
    </figure>
  );
}
