import "@/lib/i18n/fa/register";
import { pageMeta } from "@/lib/page-meta";
import GovernmentPage from "@/components/pages/GovernmentPage";
export const metadata = pageMeta("/government", "fa");
export default function Page(){return <GovernmentPage lang="fa"/>;}
