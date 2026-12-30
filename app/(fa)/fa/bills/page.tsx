import "@/lib/i18n/fa/register";
import { pageMeta } from "@/lib/page-meta";
import BillsPage from "@/components/bills/BillsPage";

export const metadata = pageMeta("/bills", "fa");
export default function Page() {
  return <BillsPage lang="fa" />;
}
