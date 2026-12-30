import "@/lib/i18n/fa/register";
import GovernmentPage from "@/components/pages/GovernmentPage";
import { governmentInOffice } from "@/lib/government-in-office";
import { pageText } from "@/lib/i18n/page-text";
import { localizedAlternates } from "@/lib/canonical";
export const metadata={title:pageText("fa")(governmentInOffice.title),description:pageText("fa")(governmentInOffice.standfirst),alternates:localizedAlternates("/fa/government")};
export default function Page(){return <GovernmentPage lang="fa"/>;}
