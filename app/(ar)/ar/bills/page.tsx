import "@/lib/i18n/ar/register";
import { pageMeta } from "@/lib/page-meta";
import BillsPage from "@/components/bills/BillsPage";

export const metadata = pageMeta("/bills", "ar");
export default function Page() {
  return <BillsPage lang="ar" />;
}
