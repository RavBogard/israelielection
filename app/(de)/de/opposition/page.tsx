import "@/lib/i18n/de/register";
import { pageMeta } from "@/lib/page-meta";
import OppositionPage from "@/components/opposition/OppositionPage";

export const metadata = pageMeta("/opposition", "de");
export default function Page() {
  return <OppositionPage lang="de" />;
}
