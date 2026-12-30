import StartPage from "@/components/pages/StartPage";
import { alternates } from "@/lib/canonical";
import { TOUR } from "@/lib/i18n/government-tour";
import { journeyText } from "@/lib/i18n/journeys";
export const metadata = {
  title: journeyText("en").title,
  description: TOUR.en.intro,
  alternates: alternates("/start"),
};
export default function Page() {
  return <StartPage />;
}
