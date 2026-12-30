import Link from "next/link";
import PageHead from "@/components/PageHead";
import { editionPath, type Lang } from "@/lib/i18n";
import { subscriptionText } from "@/lib/i18n/subscriptions";
import { emailOpen } from "@/lib/weekly-email";
import ConfirmForm from "./ConfirmForm";
import SignupForm from "./SignupForm";
import "./weekly.css";

/** /subscriptions: the signup by itself, or, until email can be sent, a plain statement that it cannot. */
export function SubscribePage({ lang }: { lang: Lang }) {
  const t = subscriptionText(lang), { email, submit, busy, sent, failed, invalid, limited } = t;
  return (
    <div className="wrap wk-page">
      <PageHead title={t.title} standfirst={t.intro} />
      {emailOpen() ? <><SignupForm lang={lang} t={{ email, submit, busy, sent, failed, invalid, limited }} /><p className="fig-note">{t.privacy}</p></> : <p>{t.closed}</p>}
      <p><Link href={editionPath("/news", lang)!}>{t.latest}</Link></p>
    </div>
  );
}
export function ConfirmPage({ lang }: { lang: Lang }) {
  const { confirmTitle, confirmText, confirm, confirmed, badLink, again, busy, failed, limited } = subscriptionText(lang);
  return (
    <div className="wrap wk-page">
      <PageHead title={confirmTitle} />
      <ConfirmForm t={{ confirmText, confirm, confirmed, badLink, again, busy, failed, limited }} signup={editionPath("/subscriptions", lang)!} />
    </div>
  );
}
