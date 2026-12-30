import "@/lib/i18n/he/register";
import { pageMeta } from "@/lib/page-meta";
import GovernmentPage from "@/components/pages/GovernmentPage";
export const metadata = pageMeta("/government", "he");
export default function Page(){return <GovernmentPage lang="he"/>;}
