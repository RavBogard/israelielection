import { SubscribePage } from "@/components/weekly/SubscriptionPages";
import { alternates } from "@/lib/canonical";
import { subscriptionText } from "@/lib/i18n/subscriptions";

const t = subscriptionText("en");
export const metadata = { title: t.title, description: t.intro, alternates: alternates("/subscriptions") };
export default function Page() {
  return <SubscribePage lang="en" />;
}
