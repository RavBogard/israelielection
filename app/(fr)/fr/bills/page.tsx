import "@/lib/i18n/fr/register";
import { pageMeta } from "@/lib/page-meta";
import BillsPage from "@/components/bills/BillsPage";

export const metadata = pageMeta("/bills", "fr");
export default function Page() {
  return <BillsPage lang="fr" />;
}
