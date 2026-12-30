import "@/lib/i18n/he/register";
import GovernmentPage from "@/components/pages/GovernmentPage";
import { governmentInOffice } from "@/lib/government-in-office";
import { pageText } from "@/lib/i18n/page-text";
import { localizedAlternates } from "@/lib/canonical";
export const metadata={title:pageText("he")(governmentInOffice.title),description:pageText("he")(governmentInOffice.standfirst),alternates:localizedAlternates("/he/government")};
export default function Page(){return <GovernmentPage lang="he"/>;}
