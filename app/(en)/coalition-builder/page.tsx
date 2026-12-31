import { builderCardSelection } from "@/lib/builder-metadata";
import type { Metadata } from "next";
import { pageMeta } from "@/lib/page-meta";
import { alternates } from "@/lib/canonical";
import BuilderPage from "@/components/pages/BuilderPage";

// Every minute: on election night the builder adds the count as it comes in.
export const revalidate = 60;

/** A shared coalition link carries its own card: the chosen parties on the 120-seat grid. */
export async function generateMetadata({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }): Promise<Metadata> {
  const q = await searchParams;
  const {ids,names,card}=await builderCardSelection(q,"en");
  if (!ids.length) return pageMeta("/coalition-builder");
  const title = "Could these parties govern together?", description = `${names.join(", ")}. See whether they reach 61 of the Knesset’s 120 seats, then change the line-up yourself.`;
  return {
    title,
    alternates: alternates("/coalition-builder"),
    description,
    openGraph: { title, description, images: [{ url: card, width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", title, description, images: [card] },
  };
}

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = await searchParams;
  const revision = typeof query.context === "string" ? query.context : undefined;
  return <BuilderPage revision={revision} lang="en" revalidate={revalidate} />;
}
