import type { Metadata } from "next";
import PollsNowPage, { POLLS_NOW_META } from "@/components/pages/PollsNowPage";
import { alternates } from "@/lib/canonical";

export const metadata: Metadata = {
  ...POLLS_NOW_META,
  alternates: alternates("/polls-now"),
};

export default function Page() {
  return <PollsNowPage />;
}
