import PageHead from "@/components/PageHead";
import { editionPath, type Lang } from "@/lib/i18n";
import { subscriptionText } from "@/lib/i18n/subscriptions";
import ConfirmForm from "./ConfirmForm";
import "./weekly.css";

/** Where the link in the confirmation email leads. */
export function ConfirmPage({ lang }: { lang: Lang }) {
  const { confirmTitle, confirmText, confirm, confirmed, badLink, again, busy, failed, limited } = subscriptionText(lang);
  return (
    <div className="wrap wk-page">
      <PageHead title={confirmTitle} />
      <ConfirmForm t={{ confirmText, confirm, confirmed, badLink, again, busy, failed, limited }} signup={editionPath("/this-week#email", lang)!} />
    </div>
  );
}
