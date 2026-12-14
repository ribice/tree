import { describe, expect, it } from "vitest";
import { thumbnail, thumbnailFile } from "../src/lib/thumbnail";

describe("portrait thumbnails", () => {
  it("uses the same file names as the static route for small and large portraits", () => {
    const photo = "/photos/example-name.jpg";
    expect(thumbnail(photo)).toBe(`/thumbnails/${thumbnailFile(photo, 112)}.webp`);
    expect(thumbnail(photo, "large")).toBe(`/thumbnails/${thumbnailFile(photo, 320)}.webp`);
  });

  it("keeps other URLs intact and skips them when generating local thumbnails", () => {
    for (const url of ["https://example.org/a.jpg", "/photos/../image.png", "/photos/photo.svg"]) {
      expect(thumbnailFile(url, 112)).toBeNull();
      expect(thumbnail(url)).toBe(url);
    }
  });
});
