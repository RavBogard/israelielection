import "@/lib/i18n/zh/register";
import { pageMeta } from "@/lib/page-meta";
import BillsPage from "@/components/bills/BillsPage";

export const metadata = pageMeta("/bills", "zh");
export default function Page() {
  return <BillsPage lang="zh" />;
}
