import { SubscribePage } from "@/components/weekly/SubscriptionPages";
import { localizedAlternates } from "@/lib/canonical";
import { subscriptionText } from "@/lib/i18n/subscriptions";

const t = subscriptionText("de");
export const metadata = { title: t.title, description: t.intro, alternates: localizedAlternates("/de/subscriptions") };
export default function Page() {
  return <SubscribePage lang="de" />;
}
