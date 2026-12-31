import { sectionMeta } from "@/lib/page-meta";
import { datasetData } from "@/lib/article-search";
import ResultsPage from "@/components/pages/ResultsPage";

export const metadata = sectionMeta("/results");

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
