/**
 * Pages folded into fuller ones (Daniel, 2026-12-31: 36 pages into 14). Each old address, in every language, leads to the
 * place its content moved to. next.config.ts turns this table into redirects, `editionPath` resolves the site's own links
 * through it, and lib/folded-pages.test.ts checks that every target exists. A page can come back: delete its line here and
 * restore its route files from history.
 */
export const FOLDS: Readonly<Record<string, string>> = {
  // The 2026 election. The poll desk, the forecast page and their parts stay in components/ for the next campaign.
  "/polls": "/results#polls",
  "/forecast": "/results#forecast",
  "/ballot": "/results#ballot",
};

/** Where an English address leads now, keeping its query. A folded page's own fragments are gone, so the target's is used. */
export function unfold(href: string): string {
  const cut = href.search(/[?#]/), path = (cut < 0 ? href : href.slice(0, cut)).replace(/(.)\/+$/, "$1"), to = FOLDS[path];
  if (!to) return href;
  const query = cut < 0 ? "" : /^\?[^#]*/.exec(href.slice(cut))?.[0] ?? "", [page, fragment] = to.split("#");
  return `${page}${query}${fragment ? `#${fragment}` : ""}`;
}
