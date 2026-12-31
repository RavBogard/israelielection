import type { Lang } from "@/lib/i18n";
import { subscriptionText } from "@/lib/i18n/subscriptions";
import { emailOpen } from "@/lib/weekly-email";
import SignupForm from "./SignupForm";
import "./weekly.css";

/** The signup under a page. Nothing shows until email can actually be sent. */
export default function EmailSignup({ lang }: { lang: Lang }) {
  if (!emailOpen()) return null;
  const { title, intro, privacy, email, submit, busy, sent, failed, invalid, limited } = subscriptionText(lang);
  return (
    <section id="email" className="wk-signup" aria-labelledby="wk-signup" data-testid="email-signup">
      <div><h2 id="wk-signup">{title}</h2><p>{intro}</p></div>
      <div><SignupForm lang={lang} t={{ email, submit, busy, sent, failed, invalid, limited }} /><p className="fig-note">{privacy}</p></div>
    </section>
  );
}
