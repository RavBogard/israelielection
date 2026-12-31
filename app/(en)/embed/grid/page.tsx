import { embedMetadata } from "@/lib/widgets";
import EmbedPage from "@/components/pages/EmbedPage";
import { EMBEDS } from "@/lib/i18n/embeds";
import type { EmbedQuery } from "@/components/pages/EmbedPage";
export const metadata = embedMetadata(EMBEDS.en.grid, "/embed/grid", "en");
export default function Page({ searchParams }: { searchParams: EmbedQuery }) {
  return <EmbedPage kind="grid" lang="en" searchParams={searchParams} />;
}
