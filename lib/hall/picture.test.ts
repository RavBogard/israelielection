import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { hallData } from "./build";
import { findMoment } from "./moments";
import { momentPicture } from "./picture";

/** How many pixels of a part of a picture differ from its ground. */
async function ink(png: Buffer, left: number, top: number, width: number, height: number) {
  const { data, info } = await sharp(png).extract({ left, top, width, height }).greyscale().raw().toBuffer({ resolveWithObject: true });
  let n = 0;
  for (let i = 0; i < data.length; i += info.channels) if (Math.abs(data[i] - data[0]) > 60) n++;
  return n;
}

describe("the picture a sent vote shows", () => {
  it.each(["en", "he"] as const)("counts both sides, in %s", async (lang) => {
    const D = hallData(lang, "2026-12-31");
    const png = Buffer.from(await (await momentPicture(D, findMoment(D, "2021-06-13")!, lang)).arrayBuffer());
    // The two counts stand either side of the middle, 320 to 375 down.
    expect(await ink(png, 500, 320, 88, 55)).toBeGreaterThan(300);
    expect(await ink(png, 612, 320, 88, 55)).toBeGreaterThan(300);
  }, 30_000);
});
