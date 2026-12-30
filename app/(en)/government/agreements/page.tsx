import { pageMeta } from "@/lib/page-meta";
import { connection } from "next/server";
import AgreementsPage from "@/components/pages/AgreementsPage";
import { resultsNow } from "@/lib/results-live";

export const metadata = pageMeta("/government/agreements");

export default async function Page() {
  // A promise's state depends on today's date.
  await connection();
  return <AgreementsPage lang="en" now={resultsNow()} />;
}
