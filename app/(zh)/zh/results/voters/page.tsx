import "@/lib/i18n/zh/register";
import VotersPage, { VOTERS_DESCRIPTION } from "@/components/voters/VotersPage";
import { localizedAlternates } from "@/lib/canonical";
import { pageText } from "@/lib/i18n/page-text";

const t = pageText("zh");
export const metadata = { title: t("How Israel voted"), description: t(VOTERS_DESCRIPTION), alternates: localizedAlternates("/zh/results/voters") };
export default function Page() {
  return <VotersPage lang="zh" />;
}
