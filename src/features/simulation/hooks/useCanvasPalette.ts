"use client";

import { useSitePreferences } from "@pixxl-tools/components";
import { useLayoutEffect } from "react";
import {
  applyCanvasPalette,
  createThemeCanvasPalette,
  readCanvasFonts,
} from "@/features/simulation/renderer/palette";
import { SITE_ACCENT } from "@/lib/site";

/**
 * Keeps the shared canvas palette in step with the site theme and accent
 * (pixxl tokens via `getThemeColors`, fonts via the computed
 * `--pixxl-font-family-*`). Returns a key that changes with the palette, for
 * canvases that only redraw on demand.
 */
export function useCanvasPalette(): string {
  const preferences = useSitePreferences();
  const theme = preferences?.resolvedTheme ?? "light";
  const accent = preferences?.accent ?? SITE_ACCENT;

  // Before paint and before the frame loop starts, so no frame uses stale colors.
  useLayoutEffect(() => {
    applyCanvasPalette(
      createThemeCanvasPalette(theme, accent, readCanvasFonts(document.documentElement))
    );
  }, [accent, theme]);

  return `${theme}:${accent}`;
}
