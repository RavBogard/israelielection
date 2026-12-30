import type { Lang } from "./i18n";

/**
 * `short` is the masthead label; `aliases` are former labels search should still find; `afterClose` items join the menus once polls close.
 * Hebrew menus only: `hrefLang` marks a link to a page in the other edition (an English guide, marked "(באנגלית)");
 * `lang` marks a label still in English (a party name with no Hebrew overlay yet).
 */
export type NavItem = { href: string; label: string; description: string; short?: string; aliases?: readonly string[]; afterClose?: true; hrefLang?: Lang; lang?: Lang };
export type NavGroup = { id: string; label: string; items: readonly NavItem[] };

/**
 * One visitor-facing catalog for header, footer, directory, search and sitemap. The groups follow the reader's
 * question: who governs, who the parties are, what divides the country, how it voted, how the system works. While a
 * campaign or a count is on, the masthead moves Elections and polls to the front (phaseNavGroups).
 */
export const NAV_GROUPS: readonly NavGroup[] = [
 {id:"government",label:"Government",items:[
  {href:"/government",label:"The government",aliases:["Forming a government","Government and formation"],description:"The government, how it was formed, and the sources for both."},
  {href:"/government/how-it-could-end",label:"How it could fall",description:"The legal routes out of office, and the dates that matter."},
  {href:"/news",label:"News and briefings",short:"News",description:"Dated daily briefings, linked to the original reporting."},
  {href:"/coalition-builder",label:"Coalition Builder",description:"Try cabinet, support and abstention roles on current or saved seats."},
  {href:"/parliament",label:"Parliament",description:"Seat allocation, separated from verified membership records."},
  {href:"/policies",label:"Policies",description:"Sourced policy background and documented implementation evidence."},
  {href:"/changes",label:"Changes and evidence",description:"Confirmed events, source evidence and saved seat revisions."},
 ]},
 {id:"parties",label:"Parties",items:[
  {href:"/parties",label:"The parties",aliases:["Party Map"],description:"Which side each party in the Knesset is on, with sources."},
  {href:"/opposition",label:"The opposition",description:"The four camps outside the government and what divides them."},
  {href:"/compare",label:"Compare positions",aliases:["Compare party positions"],description:"Recorded positions on major issues, side by side, with sources."},
  {href:"/party-history",label:"Party family tree",description:"Origins, splits, mergers and alliances over time."},
 ]},
 {id:"voters",label:"Issues and voters",items:[
  {href:"/issues",label:"Issues",description:"The policy questions shaping the election."},
  {href:"/communities",label:"Communities",aliases:["Voter communities"],description:"Voter communities, their histories and political concerns."},
  {href:"/vote-map",label:"Vote map",aliases:["Historical vote map"],description:"Verified locality results and historical election comparisons."},
  {href:"/american-lens",label:"American lens",aliases:["The American lens"],description:"Where American political categories help or misread Israel."},
 ]},
 {id:"elections",label:"Elections and polls",items:[
  {href:"/results",label:"Results",afterClose:true,description:"The official count on election night, with its source and time."},
  {href:"/polls",label:"Polls",description:"Every seat poll of the campaign and the current average."},
  {href:"/forecast",label:"Forecast",description:"The site's seat forecast, how it is made and how it is scored."},
  {href:"/ballot",label:"Every ballot list",aliases:["Submitted ballot lists"],description:"All submitted lists, minor ones included, with their status."},
  {href:"/elections",label:"Election editions",description:"Permanent election records with current and saved evidence."},
 ]},
 {id:"how",label:"How it works",items:[
  {href:"/how-it-works",label:"Guides",aliases:["How elections work"],description:"The ballot, who can vote, seats and forming a government."},
  {href:"/timeline",label:"Timeline",aliases:["Political timeline"],description:"Elections, prime ministers and key events from 1977 to 2026."},
  {href:"/glossary",label:"Glossary",description:"Election vocabulary, Hebrew terms and pronunciations."},
  {href:"/reference",label:"Reference library",description:"Guides, communities and issues with translation status."},
 ]},
];
export const NAV_UTILITIES: readonly NavItem[] = [
 {href:"/subscriptions",label:"Email updates",description:"Choose email topics and confirm your subscription."},
 {href:"/start",label:"Start here",description:"The government in office, in about five minutes and five figures."},
 {href:"/search",label:"Search",description:"Find parties, leaders, issues and terms by name or alias."},
 {href:"/resources",label:"All resources",description:"Every section and tool on one page, with a picture of each."},
 {href:"/about",label:"About and method",short:"About",description:"The project, its sourcing, automation and privacy."},
 {href:"/corrections",label:"Media inquiries and corrections",short:"Media and corrections",description:"Contact Rabbi Daniel Bogard, or draft an account-free correction."},
];
/** Canonical page entries only: section anchors must not leak into XML or search. */
export const NAV: readonly NavItem[] = [...NAV_GROUPS.flatMap(g=>g.items.filter(n=>!n.href.includes("#"))),...NAV_UTILITIES];
/** The main tools, listed on the search page while browsing. The masthead reaches them through its group menus. */
export const NAV_TOOLS: readonly NavItem[] = ["/government","/parties","/coalition-builder","/results","/polls","/vote-map","/news"].map(h=>NAV.find(n=>n.href===h)!);
/** The utilities set in the masthead bar itself; the rest sit at the foot of every open menu panel, in the phone menu and the footer. */
export const NAV_BAR: readonly string[] = ["/search","/about"];
export const navLabel=(n:NavItem)=>n.short??n.label;

/** The site's one-paragraph description, used in metadata and the footer. */
export const DESCRIPTION =
  "An English-language reference on Israeli elections: the 2026 result, the parties, the polls, the system, and how a government gets built. Every number dated and sourced.";
