import "@/lib/i18n/de/register";
import { pageMeta } from "@/lib/page-meta";
import BillsPage from "@/components/bills/BillsPage";

export const metadata = pageMeta("/bills", "de");
export default function Page() {
  return <BillsPage lang="de" />;
}
