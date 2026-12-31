import type { ReactNode } from "react";
import Link from "next/link";
import type { Lang } from "@/lib/i18n";
import chrome from "@/lib/i18n/chrome";
import { visibleNavItems } from "@/lib/navigation";
import type { NavItem } from "@/lib/site";
import EditionDescription from "./EditionDescription";
import { LangLink } from "./LangSwitch";
import Logo from "./Logo";
import { FootSupport } from "./Support";

/** What the footer links to: only the pages the masthead does not (Daniel, 2026-12-31). Labels arrive already in the reader's language. */
export const footerLinks = (utilities: readonly NavItem[], closed: boolean) => visibleNavItems(utilities, closed, "").filter((n) => !n.href.endsWith("/search"));

/** Every edition's footer. `note` is an extra line an edition must carry, such as the machine-translation notice. */
export default function SiteFooter({ lang = "en", description, utilities, closed, note }: { lang?: Lang; description: string; utilities: readonly NavItem[]; closed: boolean; note?: ReactNode }) {
  const t = chrome[lang];
  return (
    <footer className={lang === "en" ? "site-foot" : "site-foot he-foot"}>
      <div className="row">
        <Logo lang={lang} />
        <FootSupport lang={lang} />
        <div className="about">
          <div className="foot-desc"><EditionDescription legacy={description} lang={lang} /></div>
          <p>
            {t.bylineBefore}
            <a href="https://danielbogard.com" hrefLang="en">{t.bylineName}</a>
            {t.bylineAfter}
          </p>
          {note && <p>{note}</p>}
        </div>
        <nav className="cols" aria-label={t.siteMapLabel}>
          <ul>
            {footerLinks(utilities, closed).map((n) => (
              <li key={n.href}>
                <Link href={n.href} hrefLang={n.hrefLang}>
                  {n.label}
                  {lang !== "en" && n.hrefLang === "en" && ` ${t.inEnglish}`}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        {lang !== "en" && <LangLink />}
      </div>
    </footer>
  );
}
