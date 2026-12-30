import WidgetsPage from "@/components/pages/WidgetsPage";
import { pageMeta } from "@/lib/page-meta";

export const metadata = pageMeta("/widgets");
export default function Page() {
  return <WidgetsPage lang="en" />;
}
