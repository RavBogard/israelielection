import "@/lib/i18n/fr/register";
import WidgetsPage from "@/components/pages/WidgetsPage";
import { pageMeta } from "@/lib/page-meta";

export const metadata = pageMeta("/widgets", "fr");
export default function Page() {
  return <WidgetsPage lang="fr" />;
}
