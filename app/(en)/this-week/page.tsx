import type { Metadata } from "next";
import ThisWeekPage, { THIS_WEEK_META } from "@/components/pages/ThisWeekPage";
import LatestHeadlines from "@/components/news/LatestHeadlines";
import { alternates } from "@/lib/canonical";

export const metadata: Metadata = { ...THIS_WEEK_META, alternates: alternates("/this-week") };
// The headlines refresh every 15 minutes, and the page turns to the coming week by the Israeli calendar.
export const revalidate = 900;

export default function Page() {
  return <ThisWeekPage headlines={<LatestHeadlines revalidate={revalidate} />} />;
}
