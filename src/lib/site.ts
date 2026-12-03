import type { AccentPresetName } from "@pixxl-tools/components/tokens";

/** The one product name, used in the title, header, manifest and README. */
export const SITE_NAME = "particles-canvas";
export const SITE_TAGLINE = "Interactive 3D particle forces sandbox";
export const SITE_DESCRIPTION =
  "Turn force laws on and off, change their constants and watch 3D particles respond. A Canvas 2D sandbox for building intuition about charges, springs, fields, drag and collisions.";
export const SITE_URL = "https://particles-canvas.gtktsc.com";
export const SITE_LOCALE = "en-US";
/** `data-accent` preset of this site; the other gtktsc.com sites use their own. */
export const SITE_ACCENT: AccentPresetName = "violet";
export const AUTHOR_NAME = "Bartosz Gryta";

export const EXTERNAL_LINKS = {
  author: "https://gtktsc.com",
  license: "https://github.com/gtktsc/particles-canvas/blob/main/LICENSE",
  source: "https://github.com/gtktsc/particles-canvas",
} as const;
