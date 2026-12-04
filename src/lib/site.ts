import type { AccentPresetName } from "@pixxl-tools/components/tokens";

/** The one product name, used in the title, header, manifest and README. */
export const SITE_NAME = "particles-canvas";
export const SITE_TAGLINE = "Interactive 3D particle forces sandbox";
export const SITE_DESCRIPTION =
  "Turn force laws on and off, change their constants and watch 3D particles respond. A Canvas 2D sandbox for building intuition about charges, springs, fields, drag and collisions.";
/** Share-card text: shorter than SITE_DESCRIPTION so it fits OgCard's two lines. */
export const SITE_CARD_DESCRIPTION =
  "Turn force laws on and off, tune their constants and watch 3D particles respond to charges, springs, fields and drag.";
export const SITE_URL = "https://particles-canvas.gtktsc.com";
export const SITE_LOCALE = "en-US";
/** `data-accent` preset of this site; the other gtktsc.com sites use their own. */
export const SITE_ACCENT: AccentPresetName = "violet";
export const AUTHOR_NAME = "Bartosz Gryta";

/**
 * Preference cookies (theme) shared by every gtktsc.com site: `Domain=.gtktsc.com`
 * there, host-only elsewhere (localhost, preview hosts), resolved by the library.
 */
export const COOKIE_DOMAIN = { shared: ".gtktsc.com" } as const;

/**
 * App icons in `public/`, the gtktsc.com family style: the white orbit mark on
 * a tile of the light accent. `icon.svg` is the source (also the header logo);
 * the PNGs and `favicon.ico` (16/32/48) are rendered from it and committed.
 */
export const SITE_ICONS = {
  apple: "/apple-touch-icon.png",
  favicon: "/favicon.ico",
  maskable: "/icon-maskable-512.png",
  png192: "/icon-192.png",
  png512: "/icon-512.png",
  svg: "/icon.svg",
} as const;

export const EXTERNAL_LINKS = {
  author: "https://gtktsc.com",
  license: "https://opensource.org/license/mit",
  source: "https://github.com/gtktsc/particles-canvas",
  support: "https://buymeacoffee.com/gtktsc",
} as const;
