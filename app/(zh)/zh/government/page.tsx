import "@/lib/i18n/zh/register";
import GovernmentPage from "@/components/pages/GovernmentPage";
import { governmentInOffice } from "@/lib/government-in-office";
import { pageText } from "@/lib/i18n/page-text";
import { localizedAlternates } from "@/lib/canonical";
export const metadata={title:pageText("zh")(governmentInOffice.title),description:pageText("zh")(governmentInOffice.standfirst),alternates:localizedAlternates("/zh/government")};
export default function Page(){return <GovernmentPage lang="zh"/>;}
