import "@/lib/i18n/fr/register";
import { pageMeta } from "@/lib/page-meta";
import OppositionPage from "@/components/opposition/OppositionPage";

export const metadata = pageMeta("/opposition", "fr");
export default function Page() {
  return <OppositionPage lang="fr" />;
}
