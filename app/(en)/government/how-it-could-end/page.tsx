import { connection } from "next/server";
import { pageMeta } from "@/lib/page-meta";
import GovernmentEndings from "@/components/government/GovernmentEndings";
import { resultsNow } from "@/lib/results-live";

export const metadata = pageMeta("/government/how-it-could-end");
export default async function Page() {
  // The "today" line on the calendar follows the request, not the build.
  await connection();
  return <GovernmentEndings now={resultsNow()} />;
}
