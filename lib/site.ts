import type { Lang } from "./i18n";

/**
 * `aliases` are former labels search should still find; `afterClose` items wait until polls close.
 * `hrefLang` marks a link to a page in another edition (an English guide, marked "(באנגלית)" in Hebrew).
 */
export type NavItem = { href: string; label: string; description: string; aliases?: readonly string[]; afterClose?: true; hrefLang?: Lang };

/** The menu: nine pages, one tap each, in the order of the reader's questions (Daniel, 2026-12-31: 36 pages into 14). */
export const NAV_MENU: readonly NavItem[] = [
 {href:"/this-week",label:"This week",aliases:["This week in the Knesset","News and weekly summary","News and briefings","The bills that matter","Legislation","Weekly email"],description:"Meetings to watch, the news, the latest votes and the bills."},
 {href:"/government/how-it-could-end",label:"Will it last?",aliases:["How it could fall","If Israel voted today","Polls since the election"],description:"The dates that could end it, and every legal way out of office."},
 {href:"/government",label:"The government",aliases:["The coalition agreements","Forming a government","Government and formation","Changes and evidence"],description:"The government, how it was formed, and the sources for both."},
 {href:"/coalition-builder",label:"Coalition Builder",description:"Try cabinet, support and abstention roles on current or saved seats."},
 {href:"/parties",label:"Parties and members",aliases:["The parties","Party Map","Members of the Knesset"],description:"Which side each party in the Knesset is on, with sources."},
 {href:"/issues",label:"The issues",aliases:["Policies","Compare positions","Compare party positions"],description:"Seven questions that divide Israel, and where parties stand."},
 {href:"/vote-map",label:"How Israel voted",aliases:["Vote map","Historical vote map","Communities","Voter communities"],description:"Turnout, party gains and losses, and how towns voted in 2026."},
 {href:"/american-lens",label:"For Americans",aliases:["The American lens","American lens","If you live abroad","Diaspora"],description:"Where American political categories help or misread Israel."},
 {href:"/how-it-works",label:"How it works",aliases:["Guides","How elections work","Timeline","Political timeline"],description:"The ballot, who can vote, seats and forming a government."},
];
/** Pages of their own that a menu page leads to. */
export const NAV_UNDER: readonly NavItem[] = [
 {href:"/coalition-builder/get-to-may-9",label:"Get to May 9",description:"A game: pass the service law and the budget before time runs out."},
 {href:"/glossary",label:"Glossary",description:"Election vocabulary, Hebrew terms and pronunciations."},
];
/** Search sits in the masthead bar; the others are the footer. */
export const NAV_UTILITIES: readonly NavItem[] = [
 {href:"/search",label:"Search",aliases:["All resources","Reference library"],description:"Find parties, leaders, issues and terms by name or alias."},
 {href:"/results",label:"The 2026 election",aliases:["Results","Polls","Forecast","Elections"],afterClose:true,description:"The official count on election night, with its source and time."},
 {href:"/widgets",label:"For reporters",aliases:["Widgets for your site","Embeds","Media inquiries and corrections","Media and corrections"],description:"Free charts and a deadline countdown to put on your own page."},
 {href:"/about",label:"About",aliases:["About and method"],description:"The project, its sourcing, automation and privacy."},
];
/** Canonical page entries, for search, the sitemap and lists of links. */
export const NAV: readonly NavItem[] = [...NAV_MENU,...NAV_UNDER,...NAV_UTILITIES];

/** The site's one-paragraph description, used in metadata and the footer. */
export const DESCRIPTION =
  "An independent reference on Israel's government and elections: who governs, what the partners promised each other, how Israelis voted and what comes next. Every number dated and sourced.";
