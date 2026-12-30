import StartPage from "@/components/pages/StartPage";
import { localizedAlternates } from "@/lib/canonical";
import { TOUR } from "@/lib/i18n/government-tour";
import { journeyText } from "@/lib/i18n/journeys";
export const metadata = {
  title: journeyText("fa").title,
  description: TOUR.fa.intro,
  alternates: localizedAlternates("/fa/start"),
};
export default function Page() {
  return <StartPage lang="fa" />;
}
