import BillsPage from "@/components/bills/BillsPage";
import { pageMeta } from "@/lib/page-meta";
export const metadata = pageMeta("/bills");
export default function Page() {
  return <BillsPage />;
}
