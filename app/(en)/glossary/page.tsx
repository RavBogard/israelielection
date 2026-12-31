import GlossaryPage from "@/components/pages/GlossaryPage";
import { sectionMeta } from "@/lib/page-meta";

export const metadata = sectionMeta("/glossary");
export default function Page() {
  return <GlossaryPage />;
}
