import { afterEach, describe, expect, it } from "vitest";
import { hallData } from "./hall/build";
import { findMoment } from "./hall/moments";
import { governmentInOffice as g } from "./government-in-office";
import { votes } from "./knesset";
import { bigVotes, voteDay } from "./vote-day";

const law = bigVotes.find((c) => c.id === "draft-law")!, DAY = "2027-03-08", held = votes.find((v) => v.id === 46858)!;
afterEach(() => { law.day = null; law.vote = null; });

describe("vote day", () => {
  it("is off on a day with no big vote", () => { expect(voteDay("2026-12-31", bigVotes.map((c) => ({ ...c, day: null, vote: null })))).toBeNull(); });
  it("opens on the question on the day itself, and only then", () => {
    law.day = DAY;
    expect(voteDay("2027-03-07")).toBeNull(); expect(voteDay("2027-03-09")).toBeNull();
    const v = voteDay(DAY)!, now = (day: string) => hallData("en", day).stops.find((s) => s.id === "now")!;
    expect(v).toMatchObject({ state: "today", slug: null }); expect(now(DAY)).toMatchObject({ t: law.title, when: "The Knesset is due to vote today" }); expect(now("2027-03-09").t).not.toBe(law.title);
  });
  it("opens on the question even when the vote comes after the last promised day", () => {
    const late = g.dates.find((d) => d.id === "service-law")!.date.replace("03-10", "03-15"); law.day = late;
    expect(voteDay(late)!.state).toBe("today"); expect(hallData("en", late).stops.find((s) => s.id === "now")!.t).toBe(law.title);
  });
  it("shows the recorded result that day and the next, seat by seat, and drops the question once it is settled", () => {
    law.vote = held.id; const day = held.at.slice(0, 10);
    const v = voteDay(day)!, D = hallData("en", "2026-12-31"), s = D.stops.filter((x) => x.id === "v46858" || x.id === "call-draft-law");
    expect(v).toMatchObject({ state: "held", title: law.passed, for: 58, against: 50 }); expect(voteDay("2026-12-11")!.state).toBe("held"); expect(voteDay("2026-12-12")).toBeNull();
    expect(s).toHaveLength(1); expect(D.stops.some((x) => x.id === "f-law")).toBe(false);
  });
  it("adds the result to the strip by itself, at an address that lasts", () => {
    const other = votes.find((v) => v.kind === "final" && !hallData("en", "2026-12-31").stops.some((s) => s.id === `v${v.id}`))!; law.vote = other.id;
    const m = findMoment(hallData("en", "2026-12-31"), "draft-law-vote")!;
    expect(m.stop.seats!.filter((s) => s[3] === "f")).toHaveLength(other.for.length); expect(m.stop.s).toContain(`${other.for.length} to ${other.against.length}`);
  });
});
