import EmbedPage from "@/components/pages/EmbedPage";
import { pageText } from "@/lib/i18n/page-text";
import type { EmbedQuery } from "@/components/pages/EmbedPage";
export const metadata = {
  title: pageText("en")("Will Israel's government last?"),
  robots: { index: false, follow: true },
};
export default function Page({ searchParams }: { searchParams: EmbedQuery }) {
  return <EmbedPage kind="deadlines" lang="en" searchParams={searchParams} />;
}
