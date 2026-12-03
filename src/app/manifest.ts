import type { MetadataRoute } from "next";
import { getThemeColors } from "@pixxl-tools/components/tokens";
import { SITE_ACCENT, SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  const { background } = getThemeColors("light", SITE_ACCENT);

  return {
    background_color: background,
    categories: ["education", "science"],
    description: SITE_DESCRIPTION,
    display: "standalone",
    icons: [
      { sizes: "192x192", src: "/icon/192", type: "image/png" },
      { sizes: "512x512", src: "/icon/512", type: "image/png" },
      { purpose: "maskable", sizes: "512x512", src: "/icon/512", type: "image/png" },
    ],
    lang: "en-US",
    name: SITE_NAME,
    short_name: SITE_NAME,
    start_url: "/",
    theme_color: background,
  };
}
