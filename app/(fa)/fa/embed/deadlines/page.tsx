import { embedMetadata } from "@/lib/widgets";
import EmbedPage from "@/components/pages/EmbedPage";
import { pageText } from "@/lib/i18n/page-text";
export const metadata = embedMetadata(pageText("fa")("Will Israel's government last?"), "/embed/deadlines", "fa");
export const revalidate = 600;
export default function Page() {
  return <EmbedPage kind="deadlines" lang="fa" />;
}
