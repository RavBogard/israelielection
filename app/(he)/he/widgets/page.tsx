import "@/lib/i18n/he/register";
import WidgetsPage from "@/components/pages/WidgetsPage";
import { pageMeta } from "@/lib/page-meta";

export const metadata = pageMeta("/widgets", "he");
export default function Page() {
  return <WidgetsPage lang="he" />;
}
