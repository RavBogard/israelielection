import "@/lib/i18n/de/register";
import { pageMeta } from "@/lib/page-meta";
import AbroadPage from "@/components/abroad/AbroadPage";

export const metadata = pageMeta("/abroad", "de");
export default function Page() {
  return <AbroadPage lang="de" />;
}
