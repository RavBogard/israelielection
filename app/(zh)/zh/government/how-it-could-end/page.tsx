import "@/lib/i18n/zh/register";
import { pageMeta } from "@/lib/page-meta";
import { connection } from "next/server";
import GovernmentEndings from "@/components/government/GovernmentEndings";
import { resultsNow } from "@/lib/results-live";

export const metadata = pageMeta("/government/how-it-could-end", "zh");
export default async function Page() {
  await connection();
  return <GovernmentEndings lang="zh" now={resultsNow()} />;
}
