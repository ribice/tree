import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

// Each person is one Markdown file in src/content/people/<id>.md
// The frontmatter below is validated at build time, so a malformed
// contribution fails CI instead of silently breaking the site.
const people = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/people" }),
  schema: z.object({
    // Display name, e.g. "Jane Smith"
    name: z.string(),
    // "m" or "f" (used for relationship wording / future features)
    sex: z.enum(["m", "f"]).optional(),
    // Optional maiden name, shown in profile and search
    maidenName: z.string().optional(),
    // Optional nickname
    nickname: z.string().optional(),
    // Year or full date of birth (string keeps "c. 1890" possible)
    born: z.string().optional(),
    // Year or full date of death; omit if living
    died: z.string().optional(),
    // Where they were born / lived
    birthplace: z.string().optional(),
    // List of parent ids (the file name without .md of each parent)
    parents: z.array(z.string()).default([]),
    // Spouse / partner relations. Either a plain id, or an object with optional
    // marriage and divorce years: { id: "hava", married: "1971", divorced: "1990" }
    // Use divorced: "" when the couple divorced but the year is unknown.
    spouses: z
      .array(
        z.union([
          z.string(),
          z.object({
            id: z.string(),
            married: z.string().optional(),
            divorced: z.string().optional(),
          }),
        ]),
      )
      .default([]),
    // Path to a photo under /public, e.g. "/photos/jane-smith.jpg"
    photo: z.string().optional(),
    // Extended people are public, but hidden from the default tree/list/stats views.
    visibility: z.enum(["extended"]).optional(),
    // Short one-line descriptor shown under the name, e.g. "Carpenter, gardener"
    tagline: z.string().optional(),
  }),
});

// English translations, keyed by the same id as the person file. Holds the
// English bio (body) and an optional English tagline / name override. Adding a
// translation is optional — pages fall back to the Bosnian text if it is absent.
const translations = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/translations" }),
  schema: z.object({
    name: z.string().optional(),
    tagline: z.string().optional(),
  }),
});

// Family photos for /gallery. People are tagged in the order they stand, left to
// right; x and y are the centre of the face as a percentage of the image.
const localized = z.object({ bs: z.string(), en: z.string() });
const gallery = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/gallery" }),
  schema: ({ image }) =>
    z.object({
      image: image(),
      title: localized,
      note: localized.optional(),
      people: z
        .array(
          z.object({
            id: z.string(),
            x: z.number().min(0).max(100),
            y: z.number().min(0).max(100),
          }),
        )
        .default([]),
    }),
});

export const collections = { people, translations, gallery };
