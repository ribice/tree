import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { shareImage } from "../src/lib/share-image";

describe("link previews", () => {
  it("renders distinct localized JPEGs at the advertised size", async () => {
    const bs = await shareImage("bs");
    const en = await shareImage("en");
    expect(Buffer.from(bs).equals(en)).toBe(false);
    for (const image of [bs, en]) {
      expect(await sharp(image).metadata()).toMatchObject({
        format: "jpeg", width: 1200, height: 630,
      });
    }
  });

  it("renders only the birth year for living people", async () => {
    const name = "Željko Šarić";
    const fullDate = await shareImage("bs", { name, born: "21.07.1990" });
    const year = await shareImage("bs", { name, born: "1990" });
    const undated = await shareImage("bs", { name });
    expect(Buffer.from(fullDate).equals(year)).toBe(true);
    expect(Buffer.from(fullDate).equals(undated)).toBe(false);
  });
});
