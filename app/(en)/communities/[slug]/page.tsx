import type { Metadata } from "next";
import { alternates } from "@/lib/canonical";
import { ARTICLE_SEARCH_TITLES } from "@/lib/article-search";
import { notFound } from "next/navigation";
import ArticleShell from "@/components/article/ArticleShell";
import CommunityGovernment from "@/components/communities/CommunityGovernment";
import SettlementsVote from "@/components/maps/SettlementsVote";
import CommunityCount from "@/components/communities/CommunityCount";
import { COMMUNITIES, type CommunitySlug } from "@/lib/articles";
import { COMMUNITY_TOWNS } from "@/lib/communities-2026";
import { loadCommunity, communityIndex } from "@/lib/content";

export const dynamicParams = false;

export function generateStaticParams() {
  return COMMUNITIES.map((slug) => ({ slug }));
}

const known = (s: string): s is CommunitySlug => (COMMUNITIES as readonly string[]).includes(s);

export async function generateMetadata(props: PageProps<"/communities/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  if (!known(slug)) return {};
  const { meta } = await loadCommunity(slug);
  return { title: ARTICLE_SEARCH_TITLES[`/communities/${slug}`], description: meta.dek, alternates: alternates(`/communities/${slug}`) };
}

export default async function Page(props: PageProps<"/communities/[slug]">) {
  const { slug } = await props.params;
  if (!known(slug)) notFound();
  const { default: Body, meta } = await loadCommunity(slug);
  const siblings = (await communityIndex()).map((s) => ({ href: s.href, title: s.meta.title }));
  return <ArticleShell meta={meta} Body={Body} section={{ href: "/vote-map#communities", title: "Communities" }} siblings={siblings} current={`/communities/${slug}`} lead={slug in COMMUNITY_TOWNS ? <><CommunityGovernment slug={slug} />{slug === "settlers" && <SettlementsVote />}</> : undefined} after={<CommunityCount slug={slug} lang="en" />} />;
}
