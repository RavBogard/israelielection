import "@/lib/i18n/fa/register";
import { connection } from "next/server";
import AgreementsPage from "@/components/pages/AgreementsPage";
import { localizedAlternates } from "@/lib/canonical";
import { agreements } from "@/lib/coalition-agreements";
import { pageText } from "@/lib/i18n/page-text";
import { resultsNow } from "@/lib/results-live";

const t = pageText("fa");
export const metadata = { title: t(agreements.title), description: t(agreements.standfirst), alternates: localizedAlternates("/fa/government/agreements") };
export default async function Page() {
  await connection();
  return <AgreementsPage lang="fa" now={resultsNow()} />;
}
