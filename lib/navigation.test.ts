import {describe,it,expect} from "vitest";
import {existsSync,readdirSync,readFileSync} from "node:fs";
import {join} from "node:path";
// English routes live in the app/(en) route group (two root layouts; Hebrew is app/(he)/he).
const EN="app/(en)";
import {NAV,NAV_BAR,NAV_GROUPS,NAV_TOOLS,NAV_UTILITIES} from "./site";
import {HE_NAV_GROUPS,HE_NAV_UTILITIES} from "./i18n/chrome";
import {editionPath,enPath} from "./i18n";
import {ELECTIONS} from "./political-record/elections";
import {ARCHIVE_PAGES,archivePath} from "./campaign-archive";
import {resourceGroups} from "./i18n/resources";
import {activeNavGroup,canonicalNavPaths,currentNavPage,visibleNavItems,withinNavPage} from "./navigation";
describe("visitor navigation catalog",()=>{
 it("covers each actual first-level public page once with meaningful labels/descriptions",()=>{
  const pages=readdirSync(EN,{withFileTypes:true}).filter(d=>d.isDirectory()&&existsSync(join(EN,d.name,"page.tsx"))&&d.name!=="match"/* retired, redirects to /parties (Daniel, 2026-10-28) */).map(d=>`/${d.name}`);
  // Every first-level page is listed; a page below one (/government/…) may be listed too, if it exists.
  const nested=NAV.map(n=>n.href).filter(h=>h.split("/").length>2);
  for(const h of nested)expect(existsSync(join(EN,h,"page.tsx"))||ELECTIONS.some(e=>h===`/elections/${e.id}`)).toBe(true);
  expect(new Set(NAV.map(n=>n.href))).toEqual(new Set([...pages,...nested]));expect(NAV).toHaveLength(pages.length+nested.length);
  expect(NAV_GROUPS.map(g=>g.label)).toEqual(["Government","Parties","Issues and voters","Elections and polls","How it works"]);
  expect(NAV_UTILITIES.map(n=>n.href)).toEqual(["/subscriptions","/start","/search","/resources","/widgets","/about","/corrections"]);
  expect(NAV_TOOLS.map(n=>n.href)).toEqual(["/government","/parties","/coalition-builder","/results","/polls","/vote-map","/news"]);
  for(const n of NAV){expect(n.label.length).toBeGreaterThan(2);expect(n.description.length).toBeGreaterThan(20);expect(n.description.length).toBeLessThan(70);}
  for(const g of NAV_GROUPS)expect(g.label).not.toContain("&");
 });
 it("section anchor destinations reference actual HTML IDs while XML paths remain canonical",()=>{
  const all=NAV_GROUPS.flatMap(g=>g.items);expect(new Set(all.map(n=>n.href)).size).toBe(all.length);
  for(const n of all.filter(n=>n.href.includes("#"))){const [path,fragment]=n.href.split("#");expect(readFileSync(join(EN,path,"page.tsx"),"utf8")).toContain(`id="${fragment}"`);}
  expect(canonicalNavPaths(["/","/teach#packets","/teach","/teach?role=learner","/news/2026-10-05"])).toEqual(["/","/teach","/news/2026-10-05"]);
 });
 it("marks only exact page links current and locates nested pages in the right section without prefix collisions",()=>{
  expect(currentNavPage("/teach","/teach")).toBe(true);expect(currentNavPage("/teach#packets","/teach")).toBe(false);expect(currentNavPage("/parties","/parties/likud")).toBe(false);
  expect(withinNavPage("/parties","/parties/likud")).toBe(true);expect(withinNavPage("/news","/newsletter")).toBe(false);
  expect(activeNavGroup(NAV_GROUPS,"/parties/likud")).toBe("parties");expect(activeNavGroup(NAV_GROUPS,"/how-it-works/forming-a-government")).toBe("how");expect(activeNavGroup(NAV_GROUPS,"/government")).toBe("government");expect(activeNavGroup(NAV_GROUPS,"/resources")).toBeNull();
 });
 it("keeps the masthead lean: Search and About in the bar, every other page one menu away, nothing listed twice",()=>{
  expect(NAV_BAR).toEqual(["/search","/about"]);
  const menus=NAV_GROUPS.flatMap(g=>g.items.map(n=>n.href)),more=NAV_UTILITIES.filter(n=>!NAV_BAR.includes(n.href)).map(n=>n.href);
  expect(more).toEqual(["/subscriptions","/start","/resources","/widgets","/corrections"]);
  // Desktop: menus, the bar and each panel's foot. Phone: menus, then every utility. Both reach every page, each once.
  for(const reach of [[...menus,...NAV_BAR,...more],[...menus,...NAV_UTILITIES.map(n=>n.href)]]){expect(new Set(reach).size).toBe(reach.length);expect(new Set(reach)).toEqual(new Set(NAV.map(n=>n.href)));}
  expect(menus.filter(h=>h==="/polls")).toHaveLength(1);
 });
 it("gates the count until close while the government stays independently accessible",()=>{
  const items=NAV_GROUPS.find(g=>g.id==="elections")!.items,hrefs=(closed:boolean,path:string)=>visibleNavItems(items,closed,path).map(n=>n.href);
  expect(hrefs(false,"/polls")).toEqual(["/polls","/forecast","/ballot","/elections"]);
  expect(hrefs(true,"/polls")).toEqual(["/results","/polls-now","/polls","/forecast","/ballot","/elections"]);
  expect(hrefs(false,"/results")).toContain("/results");
  // While a government is in office the campaign's pages give way to the archive that holds them.
  expect(visibleNavItems(items,true,"/polls",true).map(n=>n.href)).toEqual(["/results","/polls-now",archivePath(),"/elections"]);
  expect(items.filter(n=>n.menu==="campaign").map(n=>n.href)).toEqual([...ARCHIVE_PAGES]);
  expect(HE_NAV_GROUPS.flatMap(g=>g.items).map(n=>[enPath(n.href),n.menu]).filter(([,m])=>m)).toEqual(items.map(n=>[n.href,n.menu]).filter(([,m])=>m));
  expect(NAV_GROUPS[0].items[0].href).toBe("/government");expect(NAV_GROUPS[0].items[0].afterClose).toBeUndefined();
 });
 it("keeps the Hebrew menus on the same groups, pages and order as the English ones, in Hebrew where the page is",()=>{
  const shape=(gs:readonly{id:string;items:readonly{href:string}[]}[])=>gs.map(g=>[g.id,g.items.map(n=>enPath(n.href))]);
  expect(shape(HE_NAV_GROUPS.filter(g=>g.id!=="lists"))).toEqual(shape(NAV_GROUPS));
  // A page written only in English keeps its English address and says so.
  for(const n of [...HE_NAV_GROUPS.flatMap(g=>g.items),...HE_NAV_UTILITIES])if(n.hrefLang==="en")expect(editionPath(n.href,"he")).toBeNull();else expect(n.href).toMatch(/^\/he(\/|$)/);
 });
 it("has a directory heading for every group in every language",()=>{
  for(const labels of Object.values(resourceGroups))expect(labels).toHaveLength(NAV_GROUPS.length);
  expect(resourceGroups.en).toEqual(NAV_GROUPS.map(g=>g.label));
 });
});
