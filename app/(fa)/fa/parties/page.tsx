import PartiesIndexPage from "@/components/pages/PartiesIndexPage";
import { pageMeta } from "@/lib/page-meta";
export const metadata = pageMeta("/parties", "fa");
export default function Page() {
  return <PartiesIndexPage lang="fa" />;
}
