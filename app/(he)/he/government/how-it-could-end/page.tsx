import "@/lib/i18n/he/register";
import { pageMeta } from "@/lib/page-meta";
import { connection } from "next/server";
import GovernmentEndings from "@/components/government/GovernmentEndings";
import { resultsNow } from "@/lib/results-live";

export const metadata = pageMeta("/government/how-it-could-end", "he");
export default async function Page() {
  await connection();
  return <GovernmentEndings lang="he" now={resultsNow()} />;
}
