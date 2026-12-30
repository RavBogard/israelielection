import "@/lib/i18n/ar/register";
import WidgetsPage from "@/components/pages/WidgetsPage";
import { pageMeta } from "@/lib/page-meta";

export const metadata = pageMeta("/widgets", "ar");
export default function Page() {
  return <WidgetsPage lang="ar" />;
}
