import type { ImageMetadata } from "astro";

const files = import.meta.glob<{ default: ImageMetadata }>("../assets/places/*.webp", { eager: true });

/** "Trepča, Tešanj" -> "trepca": the town itself, without region or country. */
export function placeSlug(birthplace: string): string {
  return birthplace
    .split(",")[0]!
    .trim()
    .toLowerCase()
    .replace(/đ/g, "dj")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-");
}

/** Illustration of a birthplace, or undefined when that town has none. */
export function placeArt(birthplace?: string): string | undefined {
  if (!birthplace) return undefined;
  return files[`../assets/places/${placeSlug(birthplace)}.webp`]?.default.src;
}
