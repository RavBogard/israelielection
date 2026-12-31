import ChromeGate from "@/components/ChromeGate";
import SeatContextProvider from "./seat-context/SeatContextProvider";
import { lifecycleForRender, seatContextForRender } from "@/lib/seat-context-server";
import type { Metadata } from "next";
import type { ComponentType, ReactNode } from "react";
import PrivacyAwareAnalytics from "@/components/PrivacyAwareAnalytics";
import { editionPath, isRtl } from "@/lib/i18n";
import chrome from "@/lib/i18n/chrome";
import { ui } from "@/lib/i18n/ui";
import { frank, sans } from "@/lib/fonts";
import { arabic } from "@/lib/fonts-arabic";
import { GA_ID } from "@/lib/analytics";
import { NAV_MENU, NAV_UTILITIES, type NavItem } from "@/lib/site";
import { resultsConfig, resultsNow } from "@/lib/results-live";
import { emailOpen } from "@/lib/weekly-email";
import Logo from "./Logo";
import SiteFooter from "./SiteFooter";
import Countdown from "./Countdown";
import GovernmentLine from "@/components/GovernmentLine";
import { standingGovernment } from "@/lib/standing-home";
import ExitBlocLine from "./ExitBlocLine";
import SiteNav from "./SiteNav";
import "@/app/globals.css";
import "./site-nav.css";
import "./he-chrome.css";

type Edition = "ar" | "fa" | "de" | "fr" | "zh";

export function toolMetadata(lang: Edition): Metadata {
  const t = chrome[lang];
  return {
    metadataBase: new URL("https://www.israelvotes.org"),
    title: { default: t.siteName, template: `%s | ${t.siteName}` }, description: t.description, applicationName: t.siteName,
    openGraph: { type: "website", siteName: t.siteName, locale: ({ ar: "ar_AR", fa: "fa_IR", de: "de_DE", fr: "fr_FR", zh: "zh_CN" })[lang] },
    twitter: { card: "summary_large_image" }, appleWebApp: { title: t.siteName },
  };
}

const closedBy = (iso: string) => Date.now() >= Date.parse(iso);

export default async function RtlLayout({ children, lang, provider: Provider }: { children: ReactNode; lang: Edition; provider: ComponentType<{ children: ReactNode }> }) {
  const [seatContext, lifecycle] = await Promise.all([seatContextForRender(), lifecycleForRender()]);
  const government = standingGovernment(lifecycle, resultsNow());
  const t = chrome[lang];
  const translateItem = (n: NavItem): NavItem => {
    const href = editionPath(n.href, lang);
    return { ...n, href: href ?? n.href, label: ui(lang, n.label), description: ui(lang, n.description), hrefLang: href ? lang : "en" };
  };
  const menu = NAV_MENU.map(translateItem), utilities = NAV_UTILITIES.map(translateItem);
  const pollsClose = process.env.NODE_ENV === "development" && process.env.RESULTS_FIXTURE ? "2000-01-01T00:00:00Z" : resultsConfig.pollsClose;
  const closed = closedBy(pollsClose);
  return <html lang={lang} suppressHydrationWarning dir={isRtl(lang) ? "rtl" : "ltr"} className={`${frank.variable} ${sans.variable} ${isRtl(lang) ? arabic.variable : ""}`}>
    <body className="min-h-screen flex flex-col">
      <Provider><SeatContextProvider initial={seatContext}>
        <ChromeGate><a href="#main" className="skip">{t.skip}</a>
        <header className="masthead he-masthead">
          <div className="row"><Logo lang={lang} />{!government && <Countdown lang={lang} />}<SiteNav email={emailOpen()} governing={!!government} pollsClose={pollsClose} closedAtRender={closed} menu={menu} utilities={utilities} home={`/${lang}`} /></div>
          {government ? <GovernmentLine government={government} lang={lang} /> : <ExitBlocLine lang={lang} />}
        </header></ChromeGate>
        <main id="main" className="flex-1">{children}</main>
        <ChromeGate><SiteFooter lang={lang} description={t.description} utilities={utilities} closed={closed}
          note={ui(lang, "Machine-translated edition. Source material that has changed or has no translation is shown in English.")} /></ChromeGate>
      </SeatContextProvider></Provider>
    </body>
    {process.env.VERCEL_ENV === "production" && <PrivacyAwareAnalytics gaId={GA_ID} />}
  </html>;
}
