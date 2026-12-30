import "@/lib/i18n/zh/register";
import WidgetsPage from "@/components/pages/WidgetsPage";
import { pageMeta } from "@/lib/page-meta";

export const metadata = pageMeta("/widgets", "zh");
export default function Page() {
  return <WidgetsPage lang="zh" />;
}
