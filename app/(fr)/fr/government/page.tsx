import "@/lib/i18n/fr/register";
import { pageMeta } from "@/lib/page-meta";
import GovernmentPage from "@/components/pages/GovernmentPage";
export const metadata = pageMeta("/government", "fr");
export default function Page(){return <GovernmentPage lang="fr"/>;}
