import ReferenceHub from "@/components/reference/ReferenceHub";
import ParliamentPage from "@/components/pages/ParliamentPage";
import {governmentInOffice} from "@/lib/government-in-office";
import {KNESSET_TEXT} from "@/lib/i18n/knesset";
import {currentElection} from "@/lib/political-record/elections";
import {alternates} from "@/lib/canonical";
export const metadata={title:KNESSET_TEXT["en"].title,alternates:alternates("/parliament")};
export default async function Page(){return governmentInOffice.electionId===currentElection().id?<ParliamentPage lang="en"/>:<ReferenceHub kind="parliament" lang="en"/>;}
