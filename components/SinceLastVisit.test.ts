import { describe, expect, it } from "vitest";
import { lastVisit } from "./SinceLastVisit";

const store = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) }; };

describe("since your last visit", () => {
  it("marks nothing on a first visit, then only what was added, for the whole visit", () => {
    const local = store();
    const first = store();
    expect(lastVisit(["a", "b"], "2026-12-28", local, first)).toBeNull();
    expect(lastVisit(["a", "b"], "2026-12-28", local, first)).toBeNull();
    const second = store();
    expect(lastVisit(["c", "a", "b"], "2027-01-02", local, second)).toEqual({ date: "2026-12-28", events: ["a", "b"] });
    expect(lastVisit(["c", "a", "b"], "2027-01-02", local, second)?.events).toEqual(["a", "b"]);
    expect(lastVisit(["c", "a", "b"], "2027-01-03", local, store())).toEqual({ date: "2027-01-02", events: ["c", "a", "b"] });
  });
  it("ignores a broken record", () => {
    const local = store();
    local.setItem("israel-votes-seen", "{oops");
    expect(lastVisit(["a"], "2027-01-02", local, store())).toBeNull();
  });
});
