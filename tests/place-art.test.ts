import { readdirSync, readFileSync } from "node:fs";
import matter from "gray-matter";
import { describe, expect, it } from "vitest";
import { placeArt, placeSlug } from "../src/lib/place-art";

describe("birthplace illustrations", () => {
  it("uses the town and ignores the region and country", () => {
    expect(placeSlug("Trepča, Tešanj")).toBe("trepca");
    expect(placeSlug("Vražić")).toBe("vrazic");
    expect(placeSlug("Breda, Noord-Brabant, Nizozemska")).toBe("breda");
  });

  it("falls back when the birthplace is unknown or has no illustration", () => {
    expect(placeArt(undefined)).toBeUndefined();
    expect(placeArt("Nepoznato mjesto")).toBeUndefined();
  });

  it("names every illustration after a birthplace in the tree", () => {
    const dir = "src/content/people";
    const slugs = new Set(
      readdirSync(dir)
        .map((file) => matter(readFileSync(`${dir}/${file}`, "utf8")).data.birthplace)
        .filter(Boolean)
        .map((place) => placeSlug(String(place))),
    );
    const art = readdirSync("src/assets/places").filter((file) => file.endsWith(".webp"));
    expect(art.length).toBeGreaterThan(0);
    for (const file of art) expect(slugs).toContain(file.replace(".webp", ""));
  });
});
