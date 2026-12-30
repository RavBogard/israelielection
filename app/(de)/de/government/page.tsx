import "@/lib/i18n/de/register";
import { pageMeta } from "@/lib/page-meta";
import GovernmentPage from "@/components/pages/GovernmentPage";
export const metadata = pageMeta("/government", "de");
export default function Page(){return <GovernmentPage lang="de"/>;}
