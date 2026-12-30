import type { Metadata } from "next";
import PollsNowPage from "@/components/pages/PollsNowPage";
import { alternates } from "@/lib/canonical";

export const metadata: Metadata = {
  title: "If Israel voted today: polls since the 2026 election",
  description: "Every seat poll published since Israel's October 27, 2026 election, beside the real result and the seats each party holds now.",
  alternates: alternates("/polls-now"),
};

export default function Page() {
  return <PollsNowPage />;
}
