export const portraitSizes = { small: 112, large: 320 } as const;

/** Only local portrait files have static thumbnail routes. */
export function thumbnailFile(photo: string, size: number) {
  const filename = photo.match(/^\/photos\/([\w.-]+\.(?:png|jpe?g|webp|avif))$/i)?.[1];
  return filename ? `${size}-${filename}` : null;
}

export function thumbnail(photo: string, size: keyof typeof portraitSizes = "small"): string {
  const file = thumbnailFile(photo, portraitSizes[size]);
  return file ? `/thumbnails/${file}.webp` : photo;
}
