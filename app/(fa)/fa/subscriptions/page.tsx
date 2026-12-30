import { SubscribePage } from "@/components/weekly/SubscriptionPages";
import { localizedAlternates } from "@/lib/canonical";
import { subscriptionText } from "@/lib/i18n/subscriptions";

const t = subscriptionText("fa");
export const metadata = { title: t.title, description: t.intro, alternates: localizedAlternates("/fa/subscriptions") };
export default function Page() {
  return <SubscribePage lang="fa" />;
}
