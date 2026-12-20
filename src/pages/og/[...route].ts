import type { APIRoute } from "astro";
import { locales } from "../../i18n/ui";
import { getAllPeople, getTranslations, taglineFor } from "../../lib/people";
import { shareImageFile } from "../../lib/seo";
import { shareImage } from "../../lib/share-image";

export async function getStaticPaths() {
  const people = await getAllPeople();
  const translations = await getTranslations();
  return locales.flatMap((locale) => [
    { params: { route: shareImageFile(locale) }, props: { locale } },
    ...people.map((person) => ({
      params: { route: shareImageFile(locale, person.id) },
      props: {
        locale,
        profile: { ...person.data, tagline: taglineFor(person, translations, locale) },
      },
    })),
  ]);
}

export const GET: APIRoute = async ({ props: { locale, profile } }) => {
  const bytes = await shareImage(locale, profile);
  return new Response(new Uint8Array(bytes), { headers: { "Content-Type": "image/jpeg" } });
};
