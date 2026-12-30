import "@/lib/i18n/zh/register";
import { pageMeta } from "@/lib/page-meta";
import OppositionPage from "@/components/opposition/OppositionPage";

export const metadata = pageMeta("/opposition", "zh");
export default function Page() {
  return <OppositionPage lang="zh" />;
}
