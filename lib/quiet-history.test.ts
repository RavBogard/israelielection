import { afterEach, expect, it, vi } from "vitest";
import { quietPush, quietReplace } from "./quiet-history";

afterEach(() => vi.unstubAllGlobals());
it("changes the address without the copies that count page views", () => {
  const done: unknown[][] = [], counted = vi.fn();
  class History { state = { page: 1 }; pushState(...a: unknown[]) { done.push(["push", ...a]); } replaceState(...a: unknown[]) { done.push(["replace", ...a]); } }
  const history = new History(); history.pushState = counted; history.replaceState = counted;
  vi.stubGlobal("History", History); vi.stubGlobal("window", { history });
  quietReplace("/coalition-builder?with=yashar"); quietPush("/vote-map?locality=70");
  expect(done).toEqual([["replace", { page: 1 }, "", "/coalition-builder?with=yashar"], ["push", { page: 1 }, "", "/vote-map?locality=70"]]);
  expect(counted).not.toHaveBeenCalled();
});
