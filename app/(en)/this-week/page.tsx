import type { Metadata } from "next";
import ThisWeekPage, { THIS_WEEK_META } from "@/components/pages/ThisWeekPage";
import { alternates } from "@/lib/canonical";

export const metadata: Metadata = { ...THIS_WEEK_META, alternates: alternates("/this-week") };
// The page turns to the coming week by the Israeli calendar, so it is rebuilt through the day.
export const revalidate = 1800;

export default function Page() {
  return <ThisWeekPage />;
}
