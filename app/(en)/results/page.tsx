import type { Metadata } from "next";
import { alternates } from "@/lib/canonical";
import { datasetData } from "@/lib/article-search";
import ResultsPage from "@/components/pages/ResultsPage";
import resultsText from "@/lib/i18n/results";

const t = resultsText.en.meta;
export const metadata: Metadata = { title: t.title, description: t.description, alternates: alternates("/results") };

// Every minute on election night; before then the page only says when the count starts.
export const revalidate = 60;

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: datasetData("results") }} />
      <ResultsPage lang="en" revalidate={revalidate} />
    </>
  );
}
