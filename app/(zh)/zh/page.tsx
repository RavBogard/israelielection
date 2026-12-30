import "@/lib/i18n/zh/register";
import { pageMeta } from "@/lib/page-meta";
import HomePage from "@/components/pages/HomePage";
export const revalidate = 3600;
export const metadata = pageMeta("/", "zh");
export default function Page() { return <HomePage lang="zh" revalidate={revalidate} />; }
