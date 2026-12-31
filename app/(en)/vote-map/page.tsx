import VoteMapPage from "@/components/pages/VoteMapPage";
import { voteMapMeta } from "@/lib/page-meta";

export const metadata = voteMapMeta("en");
export default function Page() {
  return <VoteMapPage lang="en" />;
}
