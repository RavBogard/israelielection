import SeatContextProvider from "@/components/seat-context/SeatContextProvider";
import type { SharedSeatContext } from "@/lib/election-lifecycle/types";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import PrivacyAwareAnalytics from "@/components/PrivacyAwareAnalytics";
import ChromeGate from "@/components/ChromeGate";
import Logo from "@/components/Logo";
import SiteFooter from "@/components/SiteFooter";
import ExitBlocLine from "./ExitBlocLine";
import GovernmentLine from "./GovernmentLine";
import { standingGovernment, type StandingGovernment } from "@/lib/standing-home";
import SiteNav from "@/components/SiteNav";
import { resultsConfig } from "@/lib/results-live";
import Countdown from "@/components/Countdown";
import { DESCRIPTION, NAV_GROUPS, NAV_UTILITIES } from "@/lib/site";
import { weeklies } from "@/lib/weekly";
import { emailOpen } from "@/lib/weekly-email";
import { allPolls } from "@/lib/data";
import { navFacts } from "@/lib/nav-facts";
import { isExit } from "@/lib/polls";
import { RSS } from "@/lib/canonical";
import { frank, sans } from "@/lib/fonts";
import { GA_ID } from "@/lib/analytics";

/**
 * The English edition's document: <html>, masthead, main and footer. Shared by app/(en)/layout.tsx and
 * app/global-not-found.tsx, so an unmatched URL gets the same chrome as every English page.
 */

export const EN_METADATA: Metadata = {
  metadataBase: new URL("https://www.israelvotes.org"),
  title: { default: "Israel Votes", template: "%s | Israel Votes" },
  description: DESCRIPTION,
  applicationName: "Israel Votes",
  alternates: { types: RSS },
  // What Facebook, iMessage, Slack and X show when a link is shared. The picture is drawn by app/(en)/opengraph-image.tsx.
  openGraph: { type: "website", siteName: "Israel Votes", locale: "en_US" },
  twitter: { card: "summary_large_image" },
  appleWebApp: { title: "Israel Votes" },
};

export const VIEWPORT = { themeColor: [{ media: "(prefers-color-scheme: light)", color: "#f6f5f1" }, { media: "(prefers-color-scheme: dark)", color: "#121210" }] };

const FACTS = navFacts({
  newestPoll: allPolls.find((p) => !isExit(p))?.published,
  newestSummary: weeklies[0]?.date,
});

/** Whether polls have closed as this page renders; the menus re-check in the browser. */
const closedBy = (iso: string) => Date.now() >= Date.parse(iso);

/** Without a lifecycle snapshot (the 404 page): the hand-checked record alone. */
const governmentNow = () => standingGovernment(null, Date.now());

export default function EnglishShell({ children, seatContext = null, government = governmentNow() }: { children: ReactNode; seatContext?: SharedSeatContext | null; government?: StandingGovernment | null }) {
  // RESULTS_FIXTURE (next dev only) rehearses the night: the strip and the menus treat the polls as closed.
  const pollsClose = process.env.NODE_ENV === "development" && process.env.RESULTS_FIXTURE ? "2000-01-01T00:00:00Z" : resultsConfig.pollsClose;
  return (
    <html lang="en" suppressHydrationWarning className={`${frank.variable} ${sans.variable}`}>
      <body className="min-h-screen flex flex-col"><SeatContextProvider initial={seatContext}>
        <ChromeGate>
        <a href="#main" className="skip">
          Skip to content
        </a>
        <header className="masthead">
          <div className="row">
            <Logo />
            {!government && <Countdown />}
            <SiteNav email={emailOpen()} facts={FACTS} governing={!!government} pollsClose={pollsClose} closedAtRender={closedBy(pollsClose)} />
          </div>
          {government ? <GovernmentLine government={government} /> : <ExitBlocLine />}
        </header>
        </ChromeGate>
        <main id="main" className="flex-1">
          {children}
        </main>
        <ChromeGate>
        <SiteFooter description={DESCRIPTION} groups={NAV_GROUPS} utilities={NAV_UTILITIES.filter((n) => n.href !== "/subscriptions" || emailOpen())} closed={closedBy(pollsClose)} governing={!!government} />
        </ChromeGate>
      </SeatContextProvider></body>
      {/* Google Analytics on the production site only, so preview deploys do not count. */}
      {process.env.VERCEL_ENV === "production" && <PrivacyAwareAnalytics gaId={GA_ID} />}
    </html>
  );
}
