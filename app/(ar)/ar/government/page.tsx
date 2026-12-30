import "@/lib/i18n/ar/register";
import GovernmentPage from "@/components/pages/GovernmentPage";
import { governmentInOffice } from "@/lib/government-in-office";
import { pageText } from "@/lib/i18n/page-text";
import { localizedAlternates } from "@/lib/canonical";
export const metadata={title:pageText("ar")(governmentInOffice.title),description:pageText("ar")(governmentInOffice.standfirst),alternates:localizedAlternates("/ar/government")};
export default function Page(){return <GovernmentPage lang="ar"/>;}
