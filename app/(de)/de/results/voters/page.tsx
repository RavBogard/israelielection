import "@/lib/i18n/de/register";
import VotersPage, { VOTERS_DESCRIPTION } from "@/components/voters/VotersPage";
import { localizedAlternates } from "@/lib/canonical";
import { pageText } from "@/lib/i18n/page-text";

const t = pageText("de");
export const metadata = { title: t("How Israel voted"), description: t(VOTERS_DESCRIPTION), alternates: localizedAlternates("/de/results/voters") };
export default function Page() {
  return <VotersPage lang="de" />;
}
