import type { Metadata } from "next";
import { alternates } from "@/lib/canonical";
import SectionIndex from "@/components/article/SectionIndex";
import { Chart } from "@/components/article/Article";
import { LEAD_CHARTS } from "@/components/article/leads";
import PartnerVoters from "@/components/communities/PartnerVoters";
import SideBars, { SideKey } from "@/components/communities/SideBars";
import { COMMUNITY_TOWNS } from "@/lib/communities-2026";
import { communityIndex } from "@/lib/content";

const INTRO =
  "Nine groups of Israeli voters: how their towns voted for the coalition, Ra'am and the opposition, how many they are and where they live, what they think on the big issues, and who they are in their own words. The groups overlap; they are not a ranking or a hierarchy.";

export const metadata: Metadata = { title: "Communities", description: INTRO, alternates: alternates("/communities") };

const LEAD = "Nine groups of Israeli voters, and how their towns voted for the parties now in government, for Ra'am and for the opposition.";
const FOOT = "The groups overlap; they are not a ranking or a hierarchy. The bars show how selected towns voted, not how a whole community voted, and each page names its towns. 2022 votes are grouped by where each party's successor stands today. Source: Central Elections Committee files by locality.";

export default async function Page() {
  const items = (await communityIndex()).map((s) => {
    const slug = s.href.split("/").at(-1)!;
    // A group with no towns of its own previews its page's lead chart.
    const figure = slug in COMMUNITY_TOWNS ? <SideBars slug={slug} /> : <div className="article ix-fig"><Chart id={LEAD_CHARTS[s.href]} compact /></div>;
    return { href: s.href, title: s.meta.title, dek: s.meta.dek, figure };
  });
  return (
    <SectionIndex
      title="Communities" intro={LEAD} items={items} band={<SideKey />} records={<PartnerVoters />} foot={FOOT}
      extra={{ href: "/vote-map", title: "Vote map", dek: "Every town by side of the government, in 2022 and 2026.", label: "Also" }}
    />
  );
}
