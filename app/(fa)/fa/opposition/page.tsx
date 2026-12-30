import "@/lib/i18n/fa/register";
import { pageMeta } from "@/lib/page-meta";
import OppositionPage from "@/components/opposition/OppositionPage";

export const metadata = pageMeta("/opposition", "fa");
export default function Page() {
  return <OppositionPage lang="fa" />;
}
