// Loads the Hebrew interface words before this module reads them (lib/i18n/he-text.ts).
import { pageMeta } from "@/lib/page-meta";
import "@/lib/i18n/he/register";
import HomePage from "@/components/pages/HomePage";

// As the English home: every minute, for election night.
export const revalidate = 60;

export const metadata = pageMeta("/", "he");

export default function Page() {
  return <HomePage lang="he" revalidate={revalidate} />;
}
