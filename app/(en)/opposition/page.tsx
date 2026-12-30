import OppositionPage from "@/components/opposition/OppositionPage";
import { alternates } from "@/lib/canonical";
import { opposition } from "@/lib/party-now";
export const metadata = { title: "The opposition", description: opposition.standfirst, alternates: alternates("/opposition") };
export default function Page() {
  return <OppositionPage />;
}
