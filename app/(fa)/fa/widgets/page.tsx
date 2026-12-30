import "@/lib/i18n/fa/register";
import WidgetsPage from "@/components/pages/WidgetsPage";
import { pageMeta } from "@/lib/page-meta";

export const metadata = pageMeta("/widgets", "fa");
export default function Page() {
  return <WidgetsPage lang="fa" />;
}
