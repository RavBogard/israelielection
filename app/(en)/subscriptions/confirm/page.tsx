import { ConfirmPage } from "@/components/weekly/SubscriptionPages";
import { subscriptionText } from "@/lib/i18n/subscriptions";

export const metadata = { title: subscriptionText("en").confirmTitle, robots: { index: false, follow: false }, referrer: "no-referrer" as const };
export default function Page() {
  return <ConfirmPage lang="en" />;
}
