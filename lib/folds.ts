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
  // How Israel voted: the 2026 vote and the communities under the map. Each community keeps its own page.
  "/results/voters": "/vote-map#voters",
  "/communities": "/vote-map#communities",
  // People: the opposition's camps, the family tree's drawing, and the 120 members and their votes. Each member keeps a page.
  "/opposition": "/parties#opposition",
  "/party-history": "/parties#family-tree",
  "/parliament": "/parties#members",
  // The government: each dated promise under the government in office, and the polls under whether it lasts.
  "/government/agreements": "/government#agreements",
  "/polls-now": "/government/how-it-could-end#polls",
  // This week: the weekly edition and headlines, the bills, and the email signup. Each edition and daily briefing keeps /news/<date>.
  "/news": "/this-week#news",
  "/bills": "/this-week#bills",
  "/subscriptions": "/this-week",
  // The comparison under the issues, life abroad under For Americans, the turning points under How it works.
  "/compare": "/issues#compare",
  "/abroad": "/american-lens#abroad",
  "/timeline": "/how-it-works#timeline",
  // Start here: the home page does that job.
  "/start": "/",
  // Every page as a plain list under the search box; media contact and corrections with the widgets, for reporters.
  "/resources": "/search#pages",
  "/corrections": "/widgets#corrections",
};

/** The campaign's pages, which come back for the next election: their redirects stay temporary, so nothing remembers them. */
export const RETURNS: ReadonlySet<string> = new Set(["/polls", "/forecast", "/ballot"]);

/** Pages whose own fragments moved with them, so a link to one still lands on it. */
const KEEPS_FRAGMENTS: readonly string[] = ["/parliament", "/compare", "/abroad", "/corrections"];

/** Where an English address leads now, keeping its query. Most folded pages' own fragments are gone, so the target's is used. */
export function unfold(href: string): string {
  const cut = href.search(/[?#]/), path = (cut < 0 ? href : href.slice(0, cut)).replace(/(.)\/+$/, "$1"), to = FOLDS[path];
  if (!to) return href;
  const query = cut < 0 ? "" : /^\?[^#]*/.exec(href.slice(cut))?.[0] ?? "", [page, part] = to.split("#");
  const own = KEEPS_FRAGMENTS.includes(path) ? href.split("#")[1] : undefined, fragment = own || part;
  return `${page}${query}${fragment ? `#${fragment}` : ""}`;
}

/** What the parts are called in lists of links, in English (translated like any menu name) and Hebrew. Add one when a page leaves the menus. */
export const FOLD_TITLES: Readonly<Record<string, { en: string; he: string }>> = {
  "/communities": { en: "Communities", he: "קהילות" },
  "/results/voters": { en: "How Israel voted", he: "איך הצביעה ישראל" },
  "/opposition": { en: "The opposition", he: "האופוזיציה" },
  "/party-history": { en: "Party family tree", he: "אילן היוחסין של המפלגות" },
  "/government/agreements": { en: "The coalition agreements", he: "ההסכמים הקואליציוניים" },
  "/news": { en: "News and weekly summary", he: "חדשות וסיכום שבועי" },
  "/bills": { en: "The bills that matter", he: "הצעות החוק שחשוב להכיר" },
  "/polls-now": { en: "If Israel voted today", he: "אילו הבחירות נערכו היום" },
  "/compare": { en: "Compare positions", he: "השוואת עמדות" },
  "/abroad": { en: "If you live abroad", he: "למי שגר בחו״ל" },
  "/timeline": { en: "Timeline", he: "ציר זמן" },
  "/corrections": { en: "Media inquiries and corrections", he: "תיקונים ופניות" },
  "/parliament": { en: "Members and votes", he: "חברי הכנסת והצבעותיהם" },
};
