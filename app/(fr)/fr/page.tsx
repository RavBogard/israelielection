import "@/lib/i18n/fr/register";
import { pageMeta } from "@/lib/page-meta";
import HomePage from "@/components/pages/HomePage";
export const revalidate = 3600;
export const metadata = pageMeta("/", "fr");
export default function Page() { return <HomePage lang="fr" revalidate={revalidate} />; }
