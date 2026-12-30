import "@/lib/i18n/he/register";
import { pageMeta } from "@/lib/page-meta";
import OppositionPage from "@/components/opposition/OppositionPage";

export const metadata = pageMeta("/opposition", "he");
export default function Page() {
  return <OppositionPage lang="he" />;
}
