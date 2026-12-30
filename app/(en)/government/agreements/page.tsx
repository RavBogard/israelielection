import type { Metadata } from "next";
import { connection } from "next/server";
import AgreementsPage from "@/components/pages/AgreementsPage";
import { alternates } from "@/lib/canonical";
import { agreements } from "@/lib/coalition-agreements";
import { resultsNow } from "@/lib/results-live";

export const metadata: Metadata = { title: agreements.title, description: agreements.standfirst, alternates: alternates("/government/agreements") };

export default async function Page() {
  // A promise's state depends on today's date.
  await connection();
  return <AgreementsPage lang="en" now={resultsNow()} />;
}
