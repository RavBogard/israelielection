import "@/lib/i18n/zh/register";
import { pageMeta } from "@/lib/page-meta";
import AbroadPage from "@/components/abroad/AbroadPage";

export const metadata = pageMeta("/abroad", "zh");
export default function Page() {
  return <AbroadPage lang="zh" />;
}
