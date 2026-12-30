import "@/lib/i18n/fa/register";
import { pageMeta } from "@/lib/page-meta";
import AbroadPage from "@/components/abroad/AbroadPage";

export const metadata = pageMeta("/abroad", "fa");
export default function Page() {
  return <AbroadPage lang="fa" />;
}
