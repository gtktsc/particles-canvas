import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { loadOgCardFonts, OG_CARD_SIZE, OgCard } from "@pixxl-tools/components/og";
import { SITE_ACCENT, SITE_CARD_DESCRIPTION, SITE_LOCALE, SITE_NAME, SITE_TAGLINE } from "@/lib/site";

export const dynamic = "force-static";

export const alt = `${SITE_NAME} – ${SITE_TAGLINE}`;
export const size = OG_CARD_SIZE;
export const contentType = "image/png";

/** The share card of every gtktsc.com site (library OgCard), with the app icon as its mark. */
export default async function OpenGraphImage() {
  const mark = readFileSync(join(process.cwd(), "public", "icon.svg"), "utf8");

  return new ImageResponse(
    (
      <OgCard
        accent={SITE_ACCENT}
        description={SITE_CARD_DESCRIPTION}
        locale={SITE_LOCALE}
        mark={mark}
        siteName={SITE_NAME}
        title={SITE_TAGLINE}
      />
    ),
    { ...size, fonts: await loadOgCardFonts() }
  );
}
