import { getCollection, type CollectionEntry } from "astro:content";

export type GalleryPhoto = CollectionEntry<"gallery">;

/** Gallery photos, optionally only those in which a person is tagged. */
export async function getGallery(personId?: string): Promise<GalleryPhoto[]> {
  const photos = await getCollection("gallery");
  return photos
    .filter((photo) => !personId || photo.data.people.some((tag) => tag.id === personId))
    .sort((a, b) => a.id.localeCompare(b.id));
}
