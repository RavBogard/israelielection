import { describe, expect, it } from "vitest";
import { LANGS } from "./index";
import { localFigure } from "./figures";
import { seatFigure, seatText, AVERAGE_ID } from "../polls";
import "./de/register";
import "./fr/register";
import home from "./home";
import FORECAST from "./forecast";
import CHROME from "./chrome";

describe("figures in German and French", () => {
  it("swaps the decimal point and the thousands comma", () => {
    expect(localFigure("52.4", "de")).toBe("52,4");
    expect(localFigure("+1,234,567", "de")).toBe("+1.234.567");
    expect(localFigure("3.25%", "de")).toBe("3,25%");
    expect(localFigure("92,000", "fr")).toBe("92\u202f000");
    expect(localFigure("3.25%", "fr")).toBe("3,25\u202f%");
  });
  it("leaves every other edition alone", () => {
    for (const lang of LANGS) if (lang !== "de" && lang !== "fr") expect(localFigure("1,234.5%", lang)).toBe("1,234.5%");
  });
  it("reaches the average seat figures", () => {
    expect(seatFigure(52.44)).toBe("52.4");
    expect(seatFigure(52.44, "de")).toBe("52,4");
    const poll = { id: AVERAGE_ID, results: { likud: { seats: 22.5 } } } as unknown as Parameters<typeof seatText>[0];
    expect(seatText(poll, "likud", true, "fr")).toBe("22,5");
  });
  // The German and French dictionaries are generated from the English ones; a new run must not bring "1,000" back.
  it("writes sample sizes and locality counts the local way", () => {
    expect(home.de.hero.pollSource("X", null, 1000, "1.1.").join("")).toContain("1.000");
    expect(home.fr.hero.pollSource("X", null, 1000, "1er").join("")).toContain("1\u202f000");
    expect(CHROME.de.strip.localities(1213)).toContain("1.213");
    expect(CHROME.fr.strip.localities(1213)).toContain("1\u202f213");
    expect(FORECAST.de.prediction.netLarger(98.2)).toContain("98,2%");
    expect(FORECAST.fr.prediction.netLarger(98.2)).toContain("98,2");
  });
});
