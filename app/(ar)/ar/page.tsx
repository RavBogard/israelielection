import "@/lib/i18n/ar/register";
import { pageMeta } from "@/lib/page-meta";
import HomePage from "@/components/pages/HomePage";
export const revalidate = 3600;
export const metadata = pageMeta("/", "ar");
export default function Page() { return <HomePage lang="ar" revalidate={revalidate} />; }
