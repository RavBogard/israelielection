import "@/lib/i18n/zh/register";
import { pageMeta } from "@/lib/page-meta";
import { connection } from "next/server";
import AgreementsPage from "@/components/pages/AgreementsPage";
import { resultsNow } from "@/lib/results-live";

export const metadata = pageMeta("/government/agreements", "zh");
export default async function Page() {
  await connection();
  return <AgreementsPage lang="zh" now={resultsNow()} />;
}
