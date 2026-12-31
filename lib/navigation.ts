import type {NavItem} from "./site";
export const canonicalNavPath=(href:string)=>href.split(/[?#]/)[0] || "/";
export const withinNavPage=(href:string,path:string)=>{const base=canonicalNavPath(href);return path===base||(base!=="/"&&path.startsWith(`${base}/`));};
/** The menu page a path belongs to: the page itself or the nearest one above it. */
export const activeNavPage=(items:readonly NavItem[],path:string)=>items.filter(n=>withinNavPage(n.href,path)).sort((a,b)=>b.href.length-a.href.length)[0]?.href??null;
export const canonicalNavPaths=(hrefs:readonly string[])=>[...new Set(hrefs.map(canonicalNavPath))];
/** The election page joins the links once polls close, or when the reader is already on it. */
export const visibleNavItems=(items:readonly NavItem[],closed:boolean,path:string)=>items.filter(n=>closed||!n.afterClose||withinNavPage(n.href,path));
/** From the close of polls until a government is in office, the election page leads the menu. */
export const menuFor=(menu:readonly NavItem[],utilities:readonly NavItem[],counting:boolean)=>counting?[...utilities.filter(n=>n.afterClose),...menu]:menu;
