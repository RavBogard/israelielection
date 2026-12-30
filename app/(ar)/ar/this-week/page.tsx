import "@/lib/i18n/ar/register";
import ThisWeekPage, { THIS_WEEK_META } from "@/components/pages/ThisWeekPage";
import { localizedAlternates } from "@/lib/canonical";
import { pageText } from "@/lib/i18n/page-text";

const t = pageText("ar");
export const metadata = { title: t(THIS_WEEK_META.title), description: t(THIS_WEEK_META.description), alternates: localizedAlternates("/ar/this-week") };
export const revalidate = 1800;
export default function Page() {
  return <ThisWeekPage lang="ar" />;
}
