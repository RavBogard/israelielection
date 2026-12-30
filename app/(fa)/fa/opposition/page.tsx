import "@/lib/i18n/fa/register";
import OppositionPage from "@/components/opposition/OppositionPage";
import { localizedAlternates } from "@/lib/canonical";
import { pageText } from "@/lib/i18n/page-text";
import { opposition } from "@/lib/party-now";

const t = pageText("fa");
export const metadata = { title: t("The opposition"), description: t(opposition.standfirst), alternates: localizedAlternates("/fa/opposition") };
export default function Page() {
  return <OppositionPage lang="fa" />;
}
