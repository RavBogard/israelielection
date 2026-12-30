import "@/lib/i18n/he/register";
import { pageMeta } from "@/lib/page-meta";
import BillsPage from "@/components/bills/BillsPage";

export const metadata = pageMeta("/bills", "he");
export default function Page() {
  return <BillsPage lang="he" />;
}
