import "@/lib/i18n/fr/register";
import GovernmentPage from "@/components/pages/GovernmentPage";
import { governmentInOffice } from "@/lib/government-in-office";
import { pageText } from "@/lib/i18n/page-text";
import { localizedAlternates } from "@/lib/canonical";
export const metadata={title:pageText("fr")(governmentInOffice.title),description:pageText("fr")(governmentInOffice.standfirst),alternates:localizedAlternates("/fr/government")};
export default function Page(){return <GovernmentPage lang="fr"/>;}
