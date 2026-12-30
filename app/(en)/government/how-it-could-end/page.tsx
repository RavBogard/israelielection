import { connection } from "next/server";
import GovernmentEndings from "@/components/government/GovernmentEndings";
import { alternates } from "@/lib/canonical";
import { endings } from "@/lib/government-endings";
import { resultsNow } from "@/lib/results-live";

export const metadata = { title: endings.title, description: endings.standfirst, alternates: alternates("/government/how-it-could-end") };
export default async function Page() {
  // The "today" line on the calendar follows the request, not the build.
  await connection();
  return <GovernmentEndings now={resultsNow()} />;
}
