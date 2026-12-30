import type { Metadata } from "next";
import { connection } from "next/server";
import PageHead from "@/components/PageHead";
import Agreements from "@/components/government/Agreements";
import { alternates } from "@/lib/canonical";
import { agreements } from "@/lib/coalition-agreements";
import { resultsNow } from "@/lib/results-live";
import "@/components/article/article.css";

export const metadata: Metadata = { title: agreements.title, description: agreements.standfirst, alternates: alternates("/government/agreements") };

export default async function Page() {
  // A promise's state depends on today's date.
  await connection();
  return (
    <div className="wrap article-page">
      <PageHead title={agreements.title} standfirst={agreements.standfirst} />
      <Agreements now={resultsNow()} />
    </div>
  );
}
