import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GA_ID } from "./analytics";
import { visitNumber } from "./usage";

const memory = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
};
let sent: unknown[][], win: Record<string, unknown>, usage: typeof import("./usage");
beforeEach(async () => {
  vi.resetModules();
  sent = [];
  win = { gtag: (...a: unknown[]) => sent.push(a), sessionStorage: memory(), location: { pathname: "/" } };
  vi.stubGlobal("window", win);
  vi.stubGlobal("document", { cookie: "" });
  usage = await import("./usage");
});
afterEach(() => vi.unstubAllGlobals());
const names = () => sent.map((a) => a[1]);

describe("counting useful visits", () => {
  it("counts a tool once, and the visit once however many things the reader does", () => {
    usage.countTool("builder"); usage.countTool("builder"); usage.countTool("compare"); usage.countShare("link");
    expect(names()).toEqual(["tool_use", "useful_visit", "tool_use", "share"]);
    expect(sent[1][2]).toEqual({ reason: "tool" });
  });
  it("counts three different pages, not one page three times", () => {
    for (const p of ["/", "/", "/", "/parties"]) usage.countPage(p);
    expect(sent).toEqual([]);
    usage.countPage("/news");
    expect(sent).toEqual([["event", "useful_visit", { reason: "pages" }]]);
  });
  it("sends nothing without the tag or once the privacy guard has latched", () => {
    win[`ga-disable-${GA_ID}`] = true;
    usage.countTool("builder"); usage.countSignup();
    expect(sent).toEqual([]);
    delete win[`ga-disable-${GA_ID}`]; delete win.gtag;
    usage.countTool("builder");
    expect(sent).toEqual([]);
  });
  it("counts a tool that is tried again after the tag has loaded", () => {
    const gtag = win.gtag; delete win.gtag; usage.countTool("builder"); win.gtag = gtag; usage.countTool("builder");
    expect(names()).toEqual(["tool_use", "useful_visit"]);
  });
  it("counts tool use in an embed without calling it a visit", () => {
    win.location = { pathname: "/he/embed/builder" };
    usage.countTool("builder"); usage.countPage("/he/embed/builder");
    expect(names()).toEqual(["tool_use"]);
  });
  it("counts a reader who has been here before", () => {
    vi.stubGlobal("document", { cookie: `_ga_${GA_ID.slice(2)}=GS2.1.s1759$o3$g1$t1` });
    usage.countPage("/");
    expect(sent).toEqual([["event", "useful_visit", { reason: "returned" }]]);
  });
  it("reads the visit number from both of Google's cookie formats and from nothing else", () => {
    expect(visitNumber("a=1; _ga_ABC=GS1.1.1700000000.4.1.1700000100.0.0.0", "G-ABC")).toBe(4);
    expect(visitNumber("_ga_ABC=GS2.1.s1759$o12$g1$t1759$j60", "G-ABC")).toBe(12);
    expect(visitNumber("_ga_XYZ=GS2.1.s1$o12$g1; _ga=GA1.1.2.3", "G-ABC")).toBe(0);
  });
});
