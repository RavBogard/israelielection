import { SubscribePage } from "@/components/weekly/SubscriptionPages";
import { localizedAlternates } from "@/lib/canonical";
import { subscriptionText } from "@/lib/i18n/subscriptions";

const t = subscriptionText("ar");
export const metadata = { title: t.title, description: t.intro, alternates: localizedAlternates("/ar/subscriptions") };
export default function Page() {
  return <SubscribePage lang="ar" />;
}
