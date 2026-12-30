import { readdirSync, readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LANGS } from "./i18n";
import { subscriptionText } from "./i18n/subscriptions";
import { weeklyHtml, weeklyText, type Weekly } from "./weekly";
import { confirmToken, CONFIRM_HOURS, issueName, readToken, sendable, sendIssue, subscribe, validEmail } from "./weekly-email";

const limit = vi.hoisted(() => ({ allowed: true }));
vi.mock("./political-record/rate-limit", () => ({ sharedLimit: async () => ({ allowed: limit.allowed }), requestLimit: async () => ({ allowed: limit.allowed }) }));
const email = vi.hoisted(() => ({ on: true }));
vi.mock("./weekly-switch", () => ({ get EMAIL_ON() { return email.on; } }));
const issues = vi.hoisted(() => ({ list: [] as unknown[] }));
vi.mock("@/data/weekly/_index.json", () => ({ default: issues.list }));

const issue: Weekly = {
  date: "2027-01-03", from: "2026-12-27", to: "2027-01-02", approved: "2027-01-03", title: "A <week>", lede: "Lede & more.",
  figure: { title: "Votes", rows: [{ label: "A bill", for: 60, against: 41 }] }, sections: [{ heading: "One", items: [{ text: "Item \"one\"", sources: [{ name: "JTA", date: "2027-01-01", url: "https://example.org/?a=1&b=2" }] }] }],
};
const sunday = Date.parse("2027-01-03T09:00:00Z");

/** Answers Resend's API from a table and records what was asked. */
function resend(answers: Record<string, [number, unknown]>) {
  const calls: { key: string; body: Record<string, unknown> }[] = [];
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    const key = `${init.method} ${url.replace("https://api.resend.com", "")}`;
    calls.push({ key, body: init.body ? JSON.parse(String(init.body)) : {} });
    const [status, body] = answers[key] ?? [500, {}];
    return new Response(JSON.stringify(body), { status });
  });
  return calls;
}
const SEGMENTS = { "GET /segments?limit=100": [200, { data: [{ id: "s1", name: "Weekly summary" }] }] } as Record<string, [number, unknown]>;

beforeEach(() => { vi.stubEnv("RESEND_API_KEY", "test-key"); limit.allowed = true; email.on = true; });
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

describe("every issue on file", () => {
  it("is complete, dated and sourced", () => {
    for (const f of readdirSync("data/weekly").filter((x) => /^\d{4}-\d\d-\d\d\.json$/.test(x))) {
      const w = JSON.parse(readFileSync(`data/weekly/${f}`, "utf8")) as Weekly;
      expect(f).toBe(`${w.date}.json`);
      expect(w.from <= w.to && w.to <= w.date).toBe(true);
      if (w.approved !== null) expect(w.approved).toMatch(/^\d{4}-\d\d-\d\d$/);
      expect(w.title.length).toBeLessThan(80);
      for (const s of w.sections) for (const i of s.items) { expect(i.sources?.length, `${f}: ${i.text}`).toBeGreaterThan(0); for (const x of i.sources!) expect(x.url).toMatch(/^https:\/\//); }
    }
  });
});

describe("the issue as an email", () => {
  it("carries the text, the sources and a way out, with markup escaped", () => {
    const html = weeklyHtml(issue), text = weeklyText(issue);
    expect(html).toContain("A &lt;week&gt;"); expect(html).toContain("https://example.org/?a=1&amp;b=2"); expect(html).toContain("December 27, 2026 to January 2, 2027");
    for (const x of [html, text]) { expect(x).toContain("{{{RESEND_UNSUBSCRIBE_URL}}}"); expect(x).toContain("https://www.israelvotes.org/news/2027-01-03"); expect(x).toContain("60"); }
  });
});

describe("the signed link", () => {
  it("gives back the address until it expires, and nothing if it was changed", () => {
    const now = Date.now(), token = confirmToken("reader@example.org", now);
    expect(readToken(token, now)).toBe("reader@example.org");
    expect(readToken(token, now + CONFIRM_HOURS * 3_600_000 + 1)).toBeNull();
    const [, mac] = token.split("."), forged = Buffer.from(JSON.stringify({ e: "other@example.org", x: now + 1e9 })).toString("base64url");
    for (const bad of [`${forged}.${mac}`, `${token}x`, `${token}.x`, "", null, "a.b"]) expect(readToken(bad, now)).toBeNull();
    vi.stubEnv("RESEND_API_KEY", "another-key");
    expect(readToken(token, now)).toBeNull();
  });
  it("accepts addresses, not headers or lists", () => {
    for (const ok of ["a@b.co", "first.last+tag@mail.example.org"]) expect(validEmail(ok)).toBe(true);
    for (const bad of ["a@b", "a b@c.org", "a@b.org,c@d.org", "a@b.org\nBcc: x@y.org", "<a@b.org>", 5]) expect(validEmail(bad)).toBe(false);
  });
});

describe("joining the list", () => {
  it("adds a new address to the one segment", async () => {
    const calls = resend({ ...SEGMENTS, "POST /contacts": [201, { id: "c" }] });
    await subscribe("a@b.org");
    expect(calls.at(-1)).toEqual({ key: "POST /contacts", body: { email: "a@b.org", unsubscribed: false, segments: [{ id: "s1" }] } });
  });
  it("lets someone back in who had left", async () => {
    const calls = resend({ ...SEGMENTS, "POST /contacts": [409, {}], "PATCH /contacts/a%40b.org": [200, {}], "POST /contacts/a%40b.org/segments/s1": [200, {}] });
    await subscribe("a@b.org");
    expect(calls.map((c) => c.key).slice(-2)).toEqual(["PATCH /contacts/a%40b.org", "POST /contacts/a%40b.org/segments/s1"]);
  });
  it("never puts the address in an error", async () => {
    resend({ ...SEGMENTS, "POST /contacts": [422, { message: "a@b.org is bad" }], "PATCH /contacts/a%40b.org": [404, { message: "a@b.org" }] });
    await expect(subscribe("a@b.org")).rejects.toThrow(/^resend_contact_404$/);
  });
});

describe("sending an issue", () => {
  it("needs approval and a fresh date", () => {
    expect(sendable(issue, sunday)).toBe(true);
    expect(sendable({ ...issue, approved: null }, sunday)).toBe(false);
    expect(sendable(issue, sunday - 86_400_000)).toBe(false);
    expect(sendable(issue, sunday + 5 * 86_400_000)).toBe(false);
    expect(sendable(undefined, sunday)).toBe(false);
  });
  it("sends once, by the name Resend keeps", async () => {
    const answers = { ...SEGMENTS, "GET /broadcasts?limit=100": [200, { data: [] }] as [number, unknown], "POST /broadcasts": [201, { id: "b" }] as [number, unknown] };
    const calls = resend(answers);
    expect(await sendIssue(issue)).toBe("sent");
    expect(calls.at(-1)!.body).toMatchObject({ segment_id: "s1", send: true, name: issueName(issue), subject: issue.title });
    const again = resend({ ...answers, "GET /broadcasts?limit=100": [200, { data: [{ name: issueName(issue) }] }] });
    expect(await sendIssue(issue)).toBe("already");
    expect(again.some((c) => c.key === "POST /broadcasts")).toBe(false);
    limit.allowed = false;
    expect(await sendIssue(issue)).toBe("busy");
  });
});

describe("the route", () => {
  const call = async (action: string, body: unknown = {}) => {
    const { POST } = await import("@/app/api/weekly/[action]/route");
    const res = await POST(new Request("https://www.israelvotes.org/api", { method: "POST", body: typeof body === "string" ? body : JSON.stringify(body) }), { params: Promise.resolve({ action }) });
    return [res.status, ((await res.json()) as { state: string }).state];
  };
  it("is closed until there is a key", async () => { vi.stubEnv("RESEND_API_KEY", ""); expect(await call("subscribe", { email: "a@b.org" })).toEqual([503, "closed"]); });
  it("sends nothing while the switch is off, even with a key", async () => {
    email.on = false;
    const calls = resend({});
    for (const action of ["subscribe", "confirm", "send"]) expect(await call(action, { email: "a@b.org" })).toEqual([503, "closed"]);
    expect(calls).toEqual([]);
  });
  it("emails a link and adds nobody", async () => {
    const calls = resend({ "POST /emails": [200, { id: "e" }] });
    expect(await call("subscribe", { email: " a@b.org ", lang: "he" })).toEqual([200, "sent"]);
    expect(calls).toHaveLength(1);
    expect(calls[0].body).toMatchObject({ to: ["a@b.org"], subject: subscriptionText("he").mailSubject });
    const url = /https:\/\/www\.israelvotes\.org\/he\/subscriptions\/confirm#(\S+)/.exec(String(calls[0].body.text))!;
    const joined = resend({ ...SEGMENTS, "POST /contacts": [201, {}] });
    expect(await call("confirm", { token: url[1] })).toEqual([200, "confirmed"]);
    expect(joined.at(-1)!.body.email).toBe("a@b.org");
  });
  it("turns away bad input, bots and floods without sending", async () => {
    const calls = resend({});
    expect(await call("subscribe", { email: "nope" })).toEqual([400, "invalid"]);
    expect(await call("subscribe", "{")).toEqual([400, "invalid"]);
    expect(await call("subscribe", { email: "a@b.org", website: "x" })).toEqual([200, "sent"]);
    expect(await call("confirm", { token: "x.y" })).toEqual([400, "invalid"]);
    expect(await call("other")).toEqual([404, "not_found"]);
    limit.allowed = false;
    expect(await call("subscribe", { email: "a@b.org" })).toEqual([429, "limited"]);
    expect(calls).toEqual([]);
  });
  it("has nothing to send without an approved issue", async () => { const calls = resend({}); expect(await call("send")).toEqual([200, "nothing_to_send"]); expect(calls).toEqual([]); });
});

it("has every signup word in every edition", () => { for (const l of LANGS) for (const [k, v] of Object.entries(subscriptionText(l))) expect(v.trim().length, `${l} ${k}`).toBeGreaterThan(1); });
