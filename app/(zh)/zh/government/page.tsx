import "@/lib/i18n/zh/register";
import { pageMeta } from "@/lib/page-meta";
import GovernmentPage from "@/components/pages/GovernmentPage";
export const metadata = pageMeta("/government", "zh");
export default function Page(){return <GovernmentPage lang="zh"/>;}
