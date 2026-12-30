import "@/lib/i18n/de/register";
import WidgetsPage from "@/components/pages/WidgetsPage";
import { pageMeta } from "@/lib/page-meta";

export const metadata = pageMeta("/widgets", "de");
export default function Page() {
  return <WidgetsPage lang="de" />;
}
