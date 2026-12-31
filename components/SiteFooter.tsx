import type { ReactNode } from "react";
import Link from "next/link";
import type { Lang } from "@/lib/i18n";
import chrome from "@/lib/i18n/chrome";
import { visibleNavItems } from "@/lib/navigation";
import { navLabel, type NavGroup, type NavItem } from "@/lib/site";
import EditionDescription from "./EditionDescription";
import { LangLink } from "./LangSwitch";
import Logo from "./Logo";
import { FootSupport } from "./Support";

/**
 * What the footer links to. It is short on purpose (Daniel, 2026-12-31): Start here and the first page of each menu group,
 * then the utilities. The menus and All resources list every page. Labels arrive already in the reader's language.
 */
export function footerLinks(groups: readonly NavGroup[], utilities: readonly NavItem[], closed: boolean, governing: boolean) {
  const is = (n: NavItem, path: string) => n.href.endsWith(path);
  const hubs = groups.filter((g) => g.id !== "lists").flatMap((g) => visibleNavItems(g.items, closed, "", governing).slice(0, 1));
  return {
    sections: [...utilities.filter((n) => is(n, "/start")), ...hubs],
    // The nameplate above already links home.
    site: utilities.filter((n) => !is(n, "/start") && !/^\/([a-z]{2})?$/.test(n.href)),
  };
}

/** Every edition's footer. `note` is an extra line an edition must carry, such as the machine-translation notice. */
export default function SiteFooter({ lang = "en", description, groups, utilities, closed, governing, note }: { lang?: Lang; description: string; groups: readonly NavGroup[]; utilities: readonly NavItem[]; closed: boolean; governing: boolean; note?: ReactNode }) {
  const t = chrome[lang];
  const { sections, site } = footerLinks(groups, utilities, closed, governing);
  const list = (items: readonly NavItem[]) => (
    <ul>
      {items.map((n) => (
        <li key={n.href}>
          <Link href={n.href} hrefLang={n.hrefLang}>
            {navLabel(n)}
            {lang !== "en" && n.hrefLang === "en" && ` ${t.inEnglish}`}
          </Link>
        </li>
      ))}
    </ul>
  );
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
          {list(sections)}
          {list(site)}
        </nav>
        {lang !== "en" && <LangLink />}
      </div>
    </footer>
  );
}
