import "@/lib/i18n/fa/register";
import { pageMeta } from "@/lib/page-meta";
import HomePage from "@/components/pages/HomePage";
export const revalidate = 3600;
export const metadata = pageMeta("/", "fa");
export default function Page() { return <HomePage lang="fa" revalidate={revalidate} />; }
