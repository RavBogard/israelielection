import "@/lib/i18n/ar/register";
import { pageMeta } from "@/lib/page-meta";
import GovernmentPage from "@/components/pages/GovernmentPage";
export const metadata = pageMeta("/government", "ar");
export default function Page(){return <GovernmentPage lang="ar"/>;}
