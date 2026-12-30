import { describe, expect, it } from "vitest";
import { deadlineCalendar, fold } from "./deadline-calendar";
import { governmentInOffice as g } from "./government-in-office";
import { LANGS } from "./i18n";

const unfold = (s: string) => s.replaceAll("\r\n ", "");

describe("the deadline calendar", () => {
  it("carries every deadline still ahead, once, as a whole day, in every language", () => {
    const ahead = g.dates.filter((d) => d.status === "ahead");
    for (const lang of LANGS) {
      const raw = deadlineCalendar(lang), text = unfold(raw);
      expect(text.match(/BEGIN:VEVENT/g)).toHaveLength(ahead.length);
      for (const d of ahead) expect(text).toContain(`DTSTART;VALUE=DATE:${d.date.replaceAll("-", "")}\r\n`);
      expect(new Set(text.match(/UID:.+/g)).size).toBe(ahead.length);
      expect(raw.replaceAll("\r\n", "")).not.toMatch(/[\r\n]/);
      for (const line of raw.split("\r\n")) expect(Buffer.byteLength(line)).toBeLessThanOrEqual(75);
    }
  });
  it("escapes commas and never splits a character when it folds", () => {
    expect(unfold(deadlineCalendar("en"))).toMatch(/DESCRIPTION:.*\\,/);
    expect(unfold(fold("ש".repeat(100)))).toBe("ש".repeat(100));
  });
});
