import { seatContextForRender } from "@/lib/seat-context-server";
import SeatBasis from "@/components/seat-context/SeatBasis";
import Link from "next/link";
import type { Metadata } from "next";
import { alternates } from "@/lib/canonical";
import { ARTICLE_SEARCH_TITLES } from "@/lib/article-search";
import { notFound } from "next/navigation";
import Answers from "@/components/answers/Answers";
import ArticleShell from "@/components/article/ArticleShell";
import { governmentInOffice } from "@/lib/government-in-office";
import { currentElection } from "@/lib/political-record/elections";
import { GUIDES, type GuideSlug } from "@/lib/articles";
import { guideIndex, loadGuide } from "@/lib/content";

export const dynamicParams = false;

export function generateStaticParams() {
  return GUIDES.map((slug) => ({ slug }));
}

const known = (s: string): s is GuideSlug => (GUIDES as readonly string[]).includes(s);

export async function generateMetadata(props: PageProps<"/how-it-works/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  if (!known(slug)) return {};
  const { meta } = await loadGuide(slug);
  return { title: ARTICLE_SEARCH_TITLES[`/how-it-works/${slug}`], description: meta.dek, alternates: alternates(`/how-it-works/${slug}`) };
}

export default async function Page(props: PageProps<"/how-it-works/[slug]">) {
  const { slug } = await props.params;
  if (!known(slug)) notFound();
  const { default: Body, meta } = await loadGuide(slug);
  const siblings = (await guideIndex()).map((s) => ({ href: s.href, title: s.meta.title }));
  const context=await seatContextForRender();
  // The line under the header already names the government in office; a saved count belongs here only before one.
  const governing = governmentInOffice.electionId === currentElection().id;
  return <>{!governing&&context&&<aside className="wrap"><SeatBasis context={context} lang="en"/><p><Link href="/results">Current evidence</Link> · <Link href="/government">Coalition talks tracker</Link></p></aside>}<ArticleShell meta={meta} Body={Body} section={{ href: "/how-it-works", title: "How it works" }} siblings={siblings} current={`/how-it-works/${slug}`} foreword={slug === "who-votes" ? <Answers page="/how-it-works/who-votes" today={meta.checked} /> : undefined} /></>;
}
