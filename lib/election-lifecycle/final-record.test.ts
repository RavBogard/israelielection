import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ fetch: vi.fn() }));
vi.mock("./acquisition", async (importOriginal) => ({ ...(await importOriginal<typeof import("./acquisition")>()), fetchPrimary: mocks.fetch }));
import { articleOf } from "./html";
import { governmentsFormed } from "./knesset-government";
import { officialOptions, parseOfficialSeats } from "./official";
import { emptyLedger, publicPolitics } from "./resolver";
import { acquirePoliticalSources } from "./sources";
import registry from "../../data/election-lifecycle-sources.json";
import type { SourceRef } from "./types";

const fixture = (n: string) => readFileSync(`lib/election-lifecycle/fixtures/${n}`, "utf8");
const page = fixture("cec26-final-excerpt.html"), register = fixture("knesset-prime-ministers.json");
const NOW = "2026-12-30T12:00:00Z", url = "https://votes26.bechirot.gov.il/nationalresults";
const source = { id: "knesset-government:x", publisher: "Knesset", title: "t", url: "https://knesset.gov.il/x", authority: "knesset", publishedAt: null, observedAt: NOW, captureHash: "h" } as SourceRef;
type Row = Record<string, unknown>;
const edit = (f: (rows: Row[]) => void) => { const d = JSON.parse(register); f(d.value); return JSON.stringify(d); };
afterEach(() => { vi.unstubAllEnvs(); mocks.fetch.mockReset(); });

describe("the 26th Knesset's official result page", () => {
  it("is accepted with all 120 seats and every valid vote", () => {
    const s = parseOfficialSeats(page, officialOptions(NOW, url));
    expect(Object.fromEntries(Object.entries(s.pointSeats).filter(([, n]) => n))).toEqual({ likud: 27, yashar: 21, byachad: 12, jl: 11, dem: 8, raam: 8, yb: 7, otzma: 7, utj: 7, shas: 6, rz: 6 });
    // The committee's own total of valid votes on the same page.
    expect(s.officialVotes?.valid).toBe(5_691_426);
  });
  it.each(["", "תוצאות סופיות", "תוצאות סופיות רשמיות יפורסמו בהמשך", "תוצאות לא סופיות רשמיות"])("is refused when the finality line reads %j", (line) => {
    expect(() => parseOfficialSeats(page.replace("תוצאות סופיות רשמיות", line), officialOptions(NOW, url))).toThrow();
  });
});

describe("the Knesset's register of prime ministers", () => {
  it("dates the new government and ignores the outgoing prime minister's row in the new Knesset", () => {
    const events = governmentsFormed(register, source, NOW);
    expect(events).toHaveLength(1);
    expect(events[0]).toMatchObject({ type: "government_formed", person: "גדי איזנקוט", effectiveAt: "2026-12-10", partyIds: [], status: "confirmed" });
  });
  it("reports nothing before the start date, or while only the outgoing government is listed", () => {
    expect(governmentsFormed(register, source, "2026-12-09T12:00:00Z")).toEqual([]);
    expect(governmentsFormed(edit((v) => v.shift()), source, NOW)).toEqual([]);
  });
  it("keeps the same event when only the row's edit time changes, or when the term ends", () => {
    const id = governmentsFormed(register, source, NOW)[0].id;
    expect(governmentsFormed(edit((v) => { v[0].LastUpdatedDate = "2027-01-05T00:00:00+02:00"; v[0].FinishDate = "2026-12-29T00:00:00+02:00"; }), source, NOW)[0].id).toBe(id);
  });
  it("refuses a reading it cannot check", () => {
    for (const bad of [edit((v) => { v[0].DutyDesc = "שר"; }), edit((v) => { v[0].GovernmentNum = null; }), edit((v) => { v[0].PersonID = 1; }), edit((v) => { v.splice(2); }), '{"value":[]}'])
      expect(() => governmentsFormed(bad, source, NOW)).toThrow("knesset_register_invalid");
    expect(() => governmentsFormed(register, { ...source, authority: "party" }, NOW)).toThrow();
  });
});

it("moves the public record to governing without the language model, and withdraws it if the register drops the row", async () => {
  vi.stubEnv("ELECTION_FORMATION_ENABLED", "true");
  vi.stubEnv("GEMINI_API_KEY", "");
  const entry = registry.sources.find((s) => s.id === "knesset-government")!;
  let body = register;
  mocks.fetch.mockImplementation(async (u: string) => { if (u === entry.index) return body; throw new Error("unavailable"); });
  const ledger = emptyLedger();
  const first = await acquirePoliticalSources(ledger, NOW);
  Object.assign(ledger, { events: first.events, health: first.health });
  expect(publicPolitics(ledger.events, ledger.health, NOW)).toMatchObject({ formationState: "governing", status: "formed" });
  const later = "2026-12-30T15:00:00Z";
  const again = await acquirePoliticalSources(ledger, later);
  expect(again.events).toHaveLength(1);
  body = edit((v) => v.shift());
  const gone = await acquirePoliticalSources(ledger, later);
  expect(gone.events[0].status).toBe("retracted");
  expect(publicPolitics(gone.events, gone.health, later).formationState).toBe("awaiting_assignment");
  body = "<html></html>";
  const broken = await acquirePoliticalSources(ledger, later);
  expect(broken.health.find((h) => h.sourceId === "knesset-government")?.status).toBe("invalid");
  expect(publicPolitics(broken.events, broken.health, later).formationState).toBe("unknown");
});

it("reads the story, not the previews, on a page that lists both as articles", () => {
  const html = `<article class="quick-hit-preview">Preview one</article><article class="quick-hit page-content"><section>The story text.</section></article><article class="quick-hit-preview">Preview two</article>`;
  expect(articleOf(html).body).toBe("The story text.");
});
