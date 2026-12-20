import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import init, { type TextStyle } from "canvaskit-wasm/full";
import sharp from "sharp";
import { useTranslations, type Locale } from "../i18n/ui";
import { publicLifespanFor, type DateSpan } from "./privacy";

export interface ShareProfile extends DateSpan {
  name: string;
  tagline?: string;
  photo?: string;
}

const width = 1200;
const height = 630;
const paper = "#faf0de";

async function stationery() {
  const village = await sharp("src/assets/village.webp")
    .extract({ left: 280, top: 30, width, height: 410 })
    .png().toBuffer();
  const oak = sharp("src/assets/oak.webp").resize(420);
  const wash = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
    <linearGradient id="sky" x2="0" y2="1">
      <stop offset=".45" stop-color="${paper}"/>
      <stop offset=".57" stop-color="${paper}" stop-opacity=".82"/>
      <stop offset=".77" stop-color="${paper}" stop-opacity="0"/>
    </linearGradient>
    <rect width="1200" height="630" fill="url(#sky)"/>
    <path d="M405 81h96m198 0h96" stroke="#b48b4b" stroke-width="2"/>
    <path d="M505 81l7 -7 7 7 -7 7zM681 81l7 -7 7 7 -7 7z" fill="#b48b4b"/>
  </svg>`);
  return sharp({ create: { width, height, channels: 3, background: paper } })
    .composite([
      { input: village, left: 0, top: 220 },
      { input: wash },
      { input: await oak.clone().png().toBuffer(), blend: "multiply", gravity: "northwest" },
      { input: await oak.flop().png().toBuffer(), blend: "multiply", gravity: "northeast" },
    ])
    .png().toBuffer();
}

async function portrait(photo: string) {
  const mask = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128">
    <circle cx="64" cy="64" r="63"/>
  </svg>`);
  return sharp(`public${photo}`).rotate().resize(128, 128)
    .composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();
}

// Reuse the local fonts and illustration for the entire static build.
async function createRenderer() {
  const ck = await init();
  const fonts = ck.TypefaceFontProvider.Make();
  const { resolve } = createRequire(import.meta.url);
  for (const subset of ["latin", "latin-ext"]) {
    const file = resolve(`@fontsource-variable/lora/files/lora-${subset}-wght-normal.woff2`);
    fonts.registerFont(readFileSync(file), subset);
  }
  fonts.registerFont(readFileSync("assets/fonts/DejaVuSans-Bold.ttf"), "sans");
  const background = ck.MakeImageFromEncoded(await stationery())!;
  const tree = ck.MakeImageFromEncoded(await sharp("public/favicon.svg").resize(92).png().toBuffer())!;

  return async (locale: Locale, profile?: ShareProfile) => {
    const t = useTranslations(locale);
    const photo = profile?.photo && ck.MakeImageFromEncoded(await portrait(profile.photo));
    const surface = ck.MakeSurface(width, height)!;
    const canvas = surface.getCanvas();

    // Fit each line by its actual glyph widths. Keep long biographies legible.
    function drawText(text: string, baseline: number, maxWidth: number, style: TextStyle, maxLines = 1) {
      const options = new ck.ParagraphStyle({
        textAlign: ck.TextAlign.Center,
        maxLines,
        ellipsis: "…",
        textStyle: { fontFamilies: ["latin", "latin-ext", "sans"], ...style },
      });
      const builder = ck.ParagraphBuilder.MakeFromFontProvider(options, fonts);
      builder.addText(text);
      const paragraph = builder.build();
      builder.delete();
      paragraph.layout(maxWidth / (maxLines > 1 ? 0.75 : 0.4));
      const scale = Math.min(1, maxWidth / paragraph.getLongestLine());
      const extraHeight = (paragraph.getNumberOfLines() - 1) * paragraph.getHeight() / maxLines;
      canvas.save();
      canvas.translate(width / 2, baseline - extraHeight * scale / 2);
      canvas.scale(scale, scale);
      canvas.drawParagraph(paragraph, -paragraph.getMaxWidth() / 2, -paragraph.getAlphabeticBaseline());
      canvas.restore();
      paragraph.delete();
    }

    try {
      canvas.drawImage(background, 0, 0);
      const mark = photo || tree;
      canvas.drawImage(mark, (width - mark.width()) / 2, 81 - mark.height() / 2);
      const label = profile ? t("site.title") : t("tree.title");
      drawText(label.toUpperCase(), profile ? 181 : 167, 600, {
        fontFamilies: ["sans"], fontSize: 28, letterSpacing: 5, color: ck.Color(140, 84, 39),
      });
      drawText(profile?.name ?? t("site.short"), profile ? 286 : 292, 990, {
        fontSize: profile ? 99 : 106, letterSpacing: -1, color: ck.Color(25, 59, 50),
        fontVariations: [{ axis: "wght", value: 650 }],
      });
      const span = profile && publicLifespanFor(profile, locale);
      const detail = profile ? [span, profile.tagline].filter(Boolean).join("  ·  ") : t("home.kicker");
      if (detail) drawText(detail, 354, 1030, {
        fontSize: 38, color: ck.Color(49, 78, 61),
        fontVariations: [{ axis: "wght", value: 500 }],
      }, 2);
      const image = surface.makeImageSnapshot();
      const bytes = image.encodeToBytes(ck.ImageFormat.JPEG, 84);
      image.delete();
      if (!bytes) throw new Error("Could not encode share image");
      return bytes;
    } finally {
      if (photo) photo.delete();
      surface.dispose();
    }
  };
}

let renderer: ReturnType<typeof createRenderer> | undefined;

export async function shareImage(locale: Locale, profile?: ShareProfile) {
  renderer ??= createRenderer();
  return (await renderer)(locale, profile);
}
