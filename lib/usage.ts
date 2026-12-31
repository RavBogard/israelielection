import { GA_ID } from "./analytics";

/**
 * What the site counts beyond page views. A visit is "useful" when the reader uses a tool, opens three different
 * pages, shares or signs up, or has been here before; useful_visit is sent once per visit, with the first reason met.
 * Only the kind of action is sent: never what the reader chose, typed or searched for.
 */
export const TOOLS = ["builder", "vote_map", "compare", "members", "vote_test", "threshold", "search", "may_9", "call_vote"] as const;
export type Tool = (typeof TOOLS)[number];
export type Share = "link" | "citation" | "embed";
export type UsefulReason = "tool" | "pages" | "share" | "signup" | "returned";
export const USEFUL_PAGES = 3;

type Gtag = (command: "event", name: string, params: Record<string, string>) => void;
type UsageWindow = Window & { gtag?: Gtag } & Record<`ga-disable-${string}`, unknown>;
type Store = Pick<Storage, "getItem" | "setItem">;

function send(name: string, params: Record<string, string>) {
  if (typeof window === "undefined") return false;
  const w = window as unknown as UsageWindow;
  // No tag on previews, private pages or once the privacy guard has latched.
  if (!w.gtag || w[`ga-disable-${GA_ID}`]) return false;
  w.gtag("event", name, params);
  return true;
}

const store = (): Store | null => {
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
};

/** An embed on someone else's site is counted as tool use, not as a visit to this one. */
const isEmbed = (path: string) => /^\/(?:[a-z]{2}\/)?embed(?:\/|$)/.test(path);

export function markUseful(reason: UsefulReason) {
  if (typeof window === "undefined" || isEmbed(window.location.pathname)) return;
  const s = store();
  if (!s || s.getItem("iv-useful")) return;
  if (send("useful_visit", { reason })) s.setItem("iv-useful", "1");
}

const used = new Set<Tool>();
/** Once per tool until the page is reloaded, so that one reader working the Builder is one use and not forty. */
export function countTool(tool: Tool) {
  if (used.has(tool)) return;
  if (send("tool_use", { tool })) used.add(tool);
  markUseful("tool");
}

export function countShare(kind: Share) {
  send("share", { method: "copy", content_type: kind });
  markUseful("share");
}

export function countSignup() {
  send("sign_up", { method: "email" });
  markUseful("signup");
}

/** Different pages opened in this visit, the new one included. */
export function pagesSeen(s: Store, path: string): number {
  let seen: string[] = [];
  try {
    const saved: unknown = JSON.parse(s.getItem("iv-pages") ?? "[]");
    if (Array.isArray(saved)) seen = saved.filter((p): p is string => typeof p === "string");
  } catch {}
  if (seen.includes(path)) return seen.length;
  seen.push(path);
  s.setItem("iv-pages", JSON.stringify(seen.slice(0, USEFUL_PAGES)));
  return seen.length;
}

/** Google Analytics' own cookie numbers this browser's visits: GS1.1.start.NUMBER... or GS2.1.s<start>$o<NUMBER>$... */
export function visitNumber(cookie: string, id: string): number {
  const value = cookie.split("; ").find((c) => c.startsWith(`_ga_${id.replace(/^G-/, "")}=`))?.split("=")[1] ?? "";
  const n = value.match(/^GS1\.\d+\.\d+\.(\d+)/)?.[1] ?? value.match(/^GS2\..*?\$o(\d+)/)?.[1];
  return n ? Number(n) : 0;
}

export function countPage(path: string) {
  if (isEmbed(path)) return;
  const s = store();
  if (s && pagesSeen(s, path) >= USEFUL_PAGES) markUseful("pages");
  if (visitNumber(document.cookie, GA_ID) > 1) markUseful("returned");
}

export const toolOf = (target: EventTarget | null): Tool | undefined => {
  const el = target instanceof Element ? target : null;
  if (!el?.closest("button, select, input, textarea, [role=button], .vm-map")) return undefined;
  const name = el.closest<HTMLElement>("[data-usage]")?.dataset.usage;
  return TOOLS.find((t) => t === name);
};
