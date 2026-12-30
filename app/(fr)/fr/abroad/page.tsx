import "@/lib/i18n/fr/register";
import { pageMeta } from "@/lib/page-meta";
import AbroadPage from "@/components/abroad/AbroadPage";

export const metadata = pageMeta("/abroad", "fr");
export default function Page() {
  return <AbroadPage lang="fr" />;
}
