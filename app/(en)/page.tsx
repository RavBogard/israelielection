import { pageMeta } from "@/lib/page-meta";
import HomePage from "@/components/pages/HomePage";

// Every minute: on election night the hero shows the count as it comes in. Before then the page
// has nothing to fetch, so regenerating it is cheap.
export const revalidate = 60;

export const metadata = pageMeta("/");

/** Tells search engines the site's name (https://developers.google.com/search/docs/appearance/site-names). */
const SITE = JSON.stringify({ "@context": "https://schema.org", "@type": "WebSite", name: "Israel Votes", alternateName: ["israelvotes.org", "ישראל בוחרת"], url: "https://www.israelvotes.org/" });

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: SITE }} />
      <HomePage lang="en" revalidate={revalidate} />
    </>
  );
}
