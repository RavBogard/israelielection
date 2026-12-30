import "@/lib/i18n/ar/register";
import VotersPage, { VOTERS_DESCRIPTION } from "@/components/voters/VotersPage";
import { localizedAlternates } from "@/lib/canonical";
import { pageText } from "@/lib/i18n/page-text";

const t = pageText("ar");
export const metadata = { title: t("How Israel voted"), description: t(VOTERS_DESCRIPTION), alternates: localizedAlternates("/ar/results/voters") };
export default function Page() {
  return <VotersPage lang="ar" />;
}
