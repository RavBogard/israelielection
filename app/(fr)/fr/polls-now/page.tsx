import "@/lib/i18n/fr/register";
import PollsNowPage, { POLLS_NOW_META } from "@/components/pages/PollsNowPage";
import { localizedAlternates } from "@/lib/canonical";
import { pageText } from "@/lib/i18n/page-text";

const t = pageText("fr");
export const metadata = { title: t(POLLS_NOW_META.title), description: t(POLLS_NOW_META.description), alternates: localizedAlternates("/fr/polls-now") };
export default function Page() {
  return <PollsNowPage lang="fr" />;
}
