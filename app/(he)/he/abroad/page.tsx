import "@/lib/i18n/he/register";
import { pageMeta } from "@/lib/page-meta";
import AbroadPage from "@/components/abroad/AbroadPage";

export const metadata = pageMeta("/abroad", "he");
export default function Page() {
  return <AbroadPage lang="he" />;
}
