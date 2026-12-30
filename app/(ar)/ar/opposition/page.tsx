import "@/lib/i18n/ar/register";
import OppositionPage from "@/components/opposition/OppositionPage";
import { localizedAlternates } from "@/lib/canonical";
import { pageText } from "@/lib/i18n/page-text";
import { opposition } from "@/lib/party-now";

const t = pageText("ar");
export const metadata = { title: t("The opposition"), description: t(opposition.standfirst), alternates: localizedAlternates("/ar/opposition") };
export default function Page() {
  return <OppositionPage lang="ar" />;
}
