import type { APIRoute } from "astro";
import sharp from "sharp";
import { getAllPeople } from "../../lib/people";
import { portraitSizes, thumbnailFile } from "../../lib/thumbnail";

export async function getStaticPaths() {
  const photos = new Set((await getAllPeople()).map((p) => p.data.photo));
  return [...photos].flatMap((photo) => {
    if (!photo) return [];
    return Object.values(portraitSizes).flatMap((size) => {
      const file = thumbnailFile(photo, size);
      return file ? [{ params: { file }, props: { photo, size } }] : [];
    });
  });
}

export const GET: APIRoute = async ({ props: { photo, size } }) => {
  const bytes = await sharp(`public${photo}`)
    .rotate()
    .resize(size, size, { fit: "cover", withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer();
  return new Response(new Uint8Array(bytes), { headers: { "Content-Type": "image/webp" } });
};
