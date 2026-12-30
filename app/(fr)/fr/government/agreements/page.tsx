import "@/lib/i18n/fr/register";
import { pageMeta } from "@/lib/page-meta";
import { connection } from "next/server";
import AgreementsPage from "@/components/pages/AgreementsPage";
import { resultsNow } from "@/lib/results-live";

export const metadata = pageMeta("/government/agreements", "fr");
export default async function Page() {
  await connection();
  return <AgreementsPage lang="fr" now={resultsNow()} />;
}
