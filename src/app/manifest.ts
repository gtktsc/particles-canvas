import type { MetadataRoute } from "next";
import { getThemeColors } from "@pixxl-tools/components/tokens";
import { SITE_ACCENT, SITE_DESCRIPTION, SITE_ICONS, SITE_NAME } from "@/lib/site";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  const { background } = getThemeColors("light", SITE_ACCENT);

  return {
    background_color: background,
    categories: ["education", "science"],
    description: SITE_DESCRIPTION,
    display: "standalone",
    icons: [
      { sizes: "192x192", src: SITE_ICONS.png192, type: "image/png" },
      { sizes: "512x512", src: SITE_ICONS.png512, type: "image/png" },
      { sizes: "any", src: SITE_ICONS.svg, type: "image/svg+xml" },
      // Full-bleed tile, the mark inside the 40 % safe circle.
      { purpose: "maskable", sizes: "512x512", src: SITE_ICONS.maskable, type: "image/png" },
    ],
    lang: "en-US",
    name: SITE_NAME,
    short_name: SITE_NAME,
    start_url: "/",
    theme_color: background,
  };
}
