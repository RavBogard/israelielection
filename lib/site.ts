import type { Lang } from "./i18n";
import { currentElection } from "./political-record/elections";

/**
 * `short` is the masthead label; `aliases` are former labels search should still find; `afterClose` items join the menus once polls close.
 * `menu` limits when the menus list an item: "campaign" pages leave for the election archive once a government is in office, and "governing" ones
 * (the archive) come in their place. Search, the sitemap and All resources list every page regardless.
 * Hebrew menus only: `hrefLang` marks a link to a page in the other edition (an English guide, marked "(באנגלית)");
 * `lang` marks a label still in English (a party name with no Hebrew overlay yet).
 */
export type NavItem = { href: string; label: string; description: string; short?: string; aliases?: readonly string[]; afterClose?: true; menu?: "campaign" | "governing"; hrefLang?: Lang; lang?: Lang };
export type NavGroup = { id: string; label: string; items: readonly NavItem[] };

/**
 * One visitor-facing catalog for header, footer, directory, search and sitemap. The groups follow the reader's
 * question: who governs, who the parties are, what divides the country, how it voted, how the system works. While a
 * campaign or a count is on, the masthead moves Elections and polls to the front (phaseNavGroups).
 */
export const NAV_GROUPS: readonly NavGroup[] = [
 {id:"government",label:"Government",items:[
  {href:"/government",label:"The government",aliases:["Forming a government","Government and formation","Changes and evidence"],description:"The government, how it was formed, and the sources for both."},
  {href:"/government/agreements",label:"The coalition agreements",description:"What the partners signed, and which promises have been kept."},
  {href:"/bills",label:"The bills that matter",short:"Bills",aliases:["Legislation","Laws"],description:"What the new Knesset has passed, what is moving, what was stopped."},
  {href:"/this-week",label:"This week in the Knesset",short:"This week",description:"The committee meetings coming up, and which ones matter."},
  {href:"/government/how-it-could-end",label:"Will it last?",aliases:["How it could fall"],description:"The dates that could end it, and every legal way out of office."},
  {href:"/news",label:"News and weekly summary",short:"News",aliases:["News and briefings"],description:"What changed each week, and the latest headlines."},
  {href:"/coalition-builder",label:"Coalition Builder",description:"Try cabinet, support and abstention roles on current or saved seats."},
  {href:"/coalition-builder/get-to-may-9",label:"Get to May 9",description:"A game: pass the service law and the budget before time runs out."},
  {href:"/parliament",label:"Members and votes",aliases:["Parliament"],description:"All 120 members, the side each sits on, and how they vote."},
 ]},
 {id:"parties",label:"Parties",items:[
  {href:"/parties",label:"The parties",aliases:["Party Map"],description:"Which side each party in the Knesset is on, with sources."},
  {href:"/opposition",label:"The opposition",description:"The four camps outside the government and what divides them."},
  {href:"/compare",label:"Compare positions",aliases:["Compare party positions"],description:"Recorded positions on major issues, side by side, with sources."},
  {href:"/party-history",label:"Party family tree",description:"Origins, splits, mergers and alliances over time."},
 ]},
 {id:"voters",label:"Issues and voters",items:[
  {href:"/issues",label:"Issues",aliases:["Policies"],description:"Seven questions that divide Israel, and where parties stand."},
  {href:"/results/voters",label:"How Israel voted",description:"Turnout, party gains and losses, and how towns voted in 2026."},
  {href:"/communities",label:"Communities",aliases:["Voter communities"],description:"Voter communities, their histories and political concerns."},
  {href:"/vote-map",label:"Vote map",aliases:["Historical vote map"],description:"Verified locality results and historical election comparisons."},
  {href:"/abroad",label:"If you live abroad",aliases:["Diaspora"],description:"What the new government means for Jews and Israelis abroad."},
  {href:"/american-lens",label:"American lens",aliases:["The American lens"],description:"Where American political categories help or misread Israel."},
 ]},
 {id:"elections",label:"Elections and polls",items:[
  {href:"/results",label:"Results",afterClose:true,description:"The official count on election night, with its source and time."},
  {href:"/polls-now",label:"If Israel voted today",afterClose:true,aliases:["Polls since the election"],description:"Seat polls taken since the election, beside the real result."},
  {href:`/elections/${currentElection().id}`,label:"2026 election archive",menu:"governing",description:"The campaign's polls, our forecast and every ballot list."},
  {href:"/polls",label:"Polls",menu:"campaign",description:"Every seat poll of the campaign and the current average."},
  {href:"/forecast",label:"Forecast",menu:"campaign",description:"The site's seat forecast, how it is made and how it is scored."},
  {href:"/ballot",label:"Every ballot list",menu:"campaign",aliases:["Submitted ballot lists"],description:"All submitted lists, minor ones included, with their status."},
 ]},
 {id:"how",label:"How it works",items:[
  {href:"/how-it-works",label:"Guides",aliases:["How elections work"],description:"The ballot, who can vote, seats and forming a government."},
  {href:"/timeline",label:"Timeline",aliases:["Political timeline"],description:"Elections, prime ministers and key events from 1977 to 2026."},
  {href:"/glossary",label:"Glossary",description:"Election vocabulary, Hebrew terms and pronunciations."},
 ]},
];
export const NAV_UTILITIES: readonly NavItem[] = [
 {href:"/subscriptions",label:"Weekly email",aliases:["Email updates"],description:"What changed in Israel's government each week, by email."},
 {href:"/start",label:"Start here",description:"The government in office, in about five minutes and five figures."},
 {href:"/search",label:"Search",description:"Find parties, leaders, issues and terms by name or alias."},
 {href:"/resources",label:"All resources",aliases:["Reference library"],description:"Every section and tool on one page, with a picture of each."},
 {href:"/widgets",label:"Widgets for your site",aliases:["Embeds"],description:"Free charts and a deadline countdown to put on your own page."},
 {href:"/about",label:"About and method",short:"About",description:"The project, its sourcing, automation and privacy."},
 {href:"/corrections",label:"Media inquiries and corrections",short:"Media and corrections",description:"Contact Rabbi Daniel Bogard, or draft an account-free correction."},
];
/** Canonical page entries only: section anchors must not leak into XML or search. */
export const NAV: readonly NavItem[] = [...NAV_GROUPS.flatMap(g=>g.items.filter(n=>!n.href.includes("#"))),...NAV_UTILITIES];
/** The main tools, listed on the search page while browsing. The masthead reaches them through its group menus. */
export const NAV_TOOLS: readonly NavItem[] = ["/government","/parties","/coalition-builder","/results","/polls-now","/vote-map","/news"].map(h=>NAV.find(n=>n.href===h)!);
/** The utilities set in the masthead bar itself; the rest sit at the foot of every open menu panel, in the phone menu and the footer. */
export const NAV_BAR: readonly string[] = ["/search","/about"];
export const navLabel=(n:NavItem)=>n.short??n.label;

/** The site's one-paragraph description, used in metadata and the footer. */
export const DESCRIPTION =
  "An independent reference on Israel's government and elections: who governs, what the partners promised each other, how Israelis voted and what comes next. Every number dated and sourced.";
