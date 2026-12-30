import type { Metadata } from "next";
import VotersPage, { VOTERS_DESCRIPTION } from "@/components/voters/VotersPage";
import { alternates } from "@/lib/canonical";

export const metadata: Metadata = {
  title: "How Israel voted",
  description: VOTERS_DESCRIPTION,
  alternates: alternates("/results/voters"),
};
export default function Page() {
  return <VotersPage />;
}
