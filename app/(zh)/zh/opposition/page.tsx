import "@/lib/i18n/zh/register";
import OppositionPage from "@/components/opposition/OppositionPage";
import { localizedAlternates } from "@/lib/canonical";
import { pageText } from "@/lib/i18n/page-text";
import { opposition } from "@/lib/party-now";

const t = pageText("zh");
export const metadata = { title: t("The opposition"), description: t(opposition.standfirst), alternates: localizedAlternates("/zh/opposition") };
export default function Page() {
  return <OppositionPage lang="zh" />;
}
