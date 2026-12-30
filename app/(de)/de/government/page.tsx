import "@/lib/i18n/de/register";
import GovernmentPage from "@/components/pages/GovernmentPage";
import { governmentInOffice } from "@/lib/government-in-office";
import { pageText } from "@/lib/i18n/page-text";
import { localizedAlternates } from "@/lib/canonical";
export const metadata={title:pageText("de")(governmentInOffice.title),description:pageText("de")(governmentInOffice.standfirst),alternates:localizedAlternates("/de/government")};
export default function Page(){return <GovernmentPage lang="de"/>;}
