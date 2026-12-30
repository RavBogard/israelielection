import type { Metadata } from "next";
import VotersPage from "@/components/voters/VotersPage";
import { alternates } from "@/lib/canonical";

export const metadata: Metadata = {
  title: "How Israel voted",
  description: "The 2026 Knesset vote against 2022: turnout, which parties gained and lost votes, how districts and towns voted, and the votes that won no seat.",
  alternates: alternates("/results/voters"),
};
export default function Page() {
  return <VotersPage />;
}
