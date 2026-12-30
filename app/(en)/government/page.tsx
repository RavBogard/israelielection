import GovernmentPage from "@/components/pages/GovernmentPage";
import { governmentInOffice } from "@/lib/government-in-office";
import { localizedAlternates } from "@/lib/canonical";
export const metadata={title:governmentInOffice.title,description:governmentInOffice.standfirst,alternates:localizedAlternates("/government")};
export default function Page(){return <GovernmentPage lang="en"/>;}
