"use client";
import { editionPath, type Lang } from "@/lib/i18n";
import { subscriptionText } from "@/lib/i18n/subscriptions";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { type MouseEvent, useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { NAV_MENU, NAV_UTILITIES, type NavItem } from "@/lib/site";
import LangSwitch from "./LangSwitch";
import { useLang } from "@/lib/i18n/lang";
import chrome from "@/lib/i18n/chrome";
import { activeNavPage, menuFor } from "@/lib/navigation";
import "./site-nav.css";
import { useSeatContext } from "./seat-context/SeatContextProvider";
import { readinessPhase } from "./election-readiness/model";

/** True once polls close; re-renders at the moment they do. The server's answer is used for hydration. */
function usePollsClosed(pollsClose: string, atRender: boolean) {
  const at = Date.parse(pollsClose);
  const subscribe = useCallback((cb: () => void) => {
    const wait = at - Date.now();
    if (!(wait > 0) || wait > 2_147_000_000) return () => {};
    const t = setTimeout(cb, wait + 500);
    return () => clearTimeout(t);
  }, [at]);
  return useSyncExternalStore(subscribe, () => Date.now() >= at, () => atRender);
}

/** A menu label, with "(באנגלית)" after a Hebrew menu's link to an English-only page. */
function Label({ n, lang }: { n: NavItem; lang: Lang }) {
  return <>{n.label}{lang !== "en" && n.hrefLang === "en" && ` ${chrome[lang].inEnglish}`}</>;
}

/**
 * The masthead's links: the menu's pages in one row, each a plain link, with Search and the language beside the
 * nameplate. On a phone, Menu opens the same list with Search first. Everything else is in the footer.
 */
export default function SiteNav({ pollsClose, closedAtRender = false, menu = NAV_MENU, utilities = NAV_UTILITIES, home = "/", governing = false, email = false }: {
  /** The weekly email is open for signup; until then no menu offers it. */ email?: boolean;
  pollsClose: string; closedAtRender?: boolean;
  /** A government is in office: the election page no longer leads the menu. */ governing?: boolean;
  menu?: readonly NavItem[]; utilities?: readonly NavItem[]; home?: string;
}) {
  const lang = useLang(), t = chrome[lang], path = usePathname();
  const navRef = useRef<HTMLElement>(null), menuRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  const timeClosed = usePollsClosed(pollsClose, closedAtRender);
  const { context } = useSeatContext();
  const closed = readinessPhase(context, timeClosed) !== "campaign";
  const items = [...menuFor(menu, utilities, closed && !governing), ...(email ? [{ href: editionPath("/this-week#email", lang)!, label: subscriptionText(lang).title, description: "" }] : [])];
  const search = utilities.find((n) => n.href.endsWith("/search"))!, active = activeNavPage(items, path);
  const follow = (e: MouseEvent) => { if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) setOpen(false); };
  // eslint-disable-next-line react-hooks/set-state-in-effect -- route navigation dismisses the open menu
  useEffect(() => { setOpen(false); }, [path]);
  useEffect(() => {
    const shut = () => setOpen(false);
    const outside = (e: PointerEvent) => { if (!navRef.current?.contains(e.target as Node)) shut(); };
    document.addEventListener("pointerdown", outside);
    window.addEventListener("popstate", shut);
    window.addEventListener("hashchange", shut);
    return () => {
      document.removeEventListener("pointerdown", outside);
      window.removeEventListener("popstate", shut);
      window.removeEventListener("hashchange", shut);
    };
  }, []);
  // "Suggested reading" is gone, and with it the control that erased its history: erase any this browser still holds.
  useEffect(() => { try { localStorage.removeItem("israel-votes-reading-v1"); } catch {} }, []);
  const link = (n: NavItem) => (
    <Link href={n.href} hrefLang={n.hrefLang} aria-current={path === n.href ? "page" : active === n.href ? "true" : undefined} onClick={follow}><Label n={n} lang={lang} /></Link>
  );
  return (
    <nav ref={navRef} className="site-nav" aria-label={t.navLabel} data-home={path === home ? "" : undefined} data-closed={closed ? "" : undefined}
      onBlur={(e) => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget as Node)) setOpen(false); }}
      onKeyDown={(e) => { if (e.key === "Escape" && open) { e.preventDefault(); setOpen(false); menuRef.current?.focus(); } }}>
      <button ref={menuRef} type="button" className="nav-mobile-toggle" aria-label={open ? t.closeMenu : t.openMenu} aria-expanded={open} aria-controls="primary-navigation" onClick={() => setOpen((v) => !v)}>{open ? t.close : t.menu}</button>
      <LangSwitch />
      <div id="primary-navigation" className={`nav-menu${open ? " mobile-open" : ""}`}>
        <div className="nav-search">{link(search)}</div>
        <ul className="nav-main">{items.map((n) => <li key={n.href}>{link(n)}</li>)}</ul>
      </div>
    </nav>
  );
}
