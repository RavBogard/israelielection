import "@/lib/i18n/de/register";
import { pageMeta } from "@/lib/page-meta";
import HomePage from "@/components/pages/HomePage";
export const revalidate = 3600;
export const metadata = pageMeta("/", "de");
export default function Page() { return <HomePage lang="de" revalidate={revalidate} />; }
