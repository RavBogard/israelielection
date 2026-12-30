import "@/lib/i18n/fr/register";
import { connection } from "next/server";
import GovernmentEndings from "@/components/government/GovernmentEndings";
import { localizedAlternates } from "@/lib/canonical";
import { endings } from "@/lib/government-endings";
import { pageText } from "@/lib/i18n/page-text";
import { resultsNow } from "@/lib/results-live";

const t = pageText("fr");
export const metadata = { title: t(endings.title), description: t(endings.standfirst), alternates: localizedAlternates("/fr/government/how-it-could-end") };
export default async function Page() {
  await connection();
  return <GovernmentEndings lang="fr" now={resultsNow()} />;
}
