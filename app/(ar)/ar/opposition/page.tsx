import "@/lib/i18n/ar/register";
import { pageMeta } from "@/lib/page-meta";
import OppositionPage from "@/components/opposition/OppositionPage";

export const metadata = pageMeta("/opposition", "ar");
export default function Page() {
  return <OppositionPage lang="ar" />;
}
