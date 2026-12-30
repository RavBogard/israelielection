import "@/lib/i18n/fa/register";
import { pageMeta } from "@/lib/page-meta";
import { connection } from "next/server";
import AgreementsPage from "@/components/pages/AgreementsPage";
import { resultsNow } from "@/lib/results-live";

export const metadata = pageMeta("/government/agreements", "fa");
export default async function Page() {
  await connection();
  return <AgreementsPage lang="fa" now={resultsNow()} />;
}
