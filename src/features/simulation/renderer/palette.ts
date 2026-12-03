import { getThemeColors } from "@pixxl-tools/components/tokens";

/**
 * Canvas colors and fonts, derived from the pixxl design tokens so the
 * scene follows the site theme (light/dark) and accent. Renderers read the
 * shared `canvasPalette`; the canvas component replaces its contents when
 * the theme changes (`applyCanvasPalette`), and the next frame uses them.
 */
export type CanvasPalette = {
  canvasBackground: string;
  canvasAxisFont: string;
  canvasLabelFont: string;
  dragSelectionActive: string;
  dragSelectionIdle: string;
  dragVector: string;
  fieldVector: string;
  forceVector: string;
  fpsDanger: string;
  fpsFont: string;
  fpsGood: string;
  fpsWarning: string;
  graphAngularMomentum: string;
  graphAverageSpeed: string;
  graphBackground: string;
  graphGridLine: string;
  graphMomentum: string;
  graphTotalEnergy: string;
  particleCollisionRing: string;
  /** Negative particles. */
  particleElectron: string;
  /** "r, g, b" channels for depth-shaded negative particles. */
  particleDepthElectronRgb: string;
  particleDepthNeutronRgb: string;
  particleDepthProtonRgb: string;
  particleLabel: string;
  /** Neutral particles. */
  particleNeutron: string;
  /** Positive particles. */
  particleProton: string;
  particleTrail: string;
  potentialNegativeRgb: string;
  potentialPositiveRgb: string;
  probeLabel: string;
  probeStroke: string;
  probeVector: string;
  selectionFrame: string;
  velocityVector: string;
  worldAxisX: string;
  worldAxisY: string;
  worldAxisZ: string;
  worldCenterLabel: string;
  worldCenterStroke: string;
  worldEdgeRgb: string;
  worldFace: string;
  worldGrid: string;
};

export type ThemeColorMap = Record<string, string>;

export type CanvasFonts = {
  mono: string;
  sans: string;
};

export const DEFAULT_CANVAS_FONTS: CanvasFonts = {
  mono: 'ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace',
  sans: "system-ui, sans-serif",
};

/** `#7143d4` → `"113, 67, 212"` (alpha is added by `rgba`). */
export function hexToRgbChannels(hex: string): string {
  const value = hex.trim().replace(/^#/, "");
  const full =
    value.length === 3 || value.length === 4
      ? [...value.slice(0, 3)].map((digit) => digit + digit).join("")
      : value.slice(0, 6);
  const parsed = Number.parseInt(full, 16);

  if (full.length !== 6 || Number.isNaN(parsed)) {
    return "128, 128, 128";
  }

  return `${(parsed >> 16) & 255}, ${(parsed >> 8) & 255}, ${parsed & 255}`;
}

export function rgba(rgbChannels: string, alpha: number): string {
  return `rgba(${rgbChannels}, ${alpha})`;
}

export function createCanvasPalette(
  colors: ThemeColorMap,
  fonts: CanvasFonts = DEFAULT_CANVAS_FONTS,
): CanvasPalette {
  const color = (name: string, fallback = "#808080") => colors[name] ?? fallback;
  const channels = (name: string) => hexToRgbChannels(color(name));

  return {
    canvasAxisFont: `500 12px ${fonts.mono}`,
    canvasBackground: color("surface"),
    canvasLabelFont: `11px ${fonts.mono}`,
    dragSelectionActive: rgba(channels("success"), 0.14),
    dragSelectionIdle: rgba(channels("success"), 0.05),
    dragVector: color("accent-text"),
    fieldVector: rgba(channels("info-text"), 0.6),
    forceVector: color("accent-text"),
    fpsDanger: color("danger-text"),
    fpsFont: `600 13px ${fonts.sans}`,
    fpsGood: color("success-text"),
    fpsWarning: color("warning-text"),
    graphAngularMomentum: color("success-text"),
    graphAverageSpeed: color("info-text"),
    graphBackground: color("surface-muted"),
    graphGridLine: color("border"),
    graphMomentum: color("danger-text"),
    graphTotalEnergy: color("warning-text"),
    particleCollisionRing: rgba(channels("warning"), 0.75),
    particleDepthElectronRgb: channels("info"),
    particleDepthNeutronRgb: channels("text-muted"),
    particleDepthProtonRgb: channels("danger"),
    particleElectron: rgba(channels("info"), 1),
    particleLabel: color("text-muted"),
    particleNeutron: rgba(channels("text-muted"), 1),
    particleProton: rgba(channels("danger"), 1),
    particleTrail: rgba(channels("text-muted"), 0.32),
    potentialNegativeRgb: channels("info"),
    potentialPositiveRgb: channels("warning"),
    probeLabel: color("text-muted"),
    probeStroke: color("text"),
    probeVector: color("text"),
    selectionFrame: rgba(channels("success-text"), 0.85),
    velocityVector: color("warning-text"),
    worldAxisX: color("danger-text"),
    worldAxisY: color("success-text"),
    worldAxisZ: color("info-text"),
    worldCenterLabel: color("text-muted"),
    worldCenterStroke: color("text"),
    worldEdgeRgb: channels("accent-text"),
    worldFace: rgba(channels("accent"), 0.05),
    worldGrid: color("border"),
  };
}

/** Palette for a resolved theme and accent preset, straight from the tokens. */
export function createThemeCanvasPalette(
  theme: "dark" | "light",
  accent: Parameters<typeof getThemeColors>[1],
  fonts?: CanvasFonts,
): CanvasPalette {
  return createCanvasPalette(getThemeColors(theme, accent), fonts);
}

/**
 * Font stacks from the computed `--pixxl-font-family-*` tokens (with the
 * next/font Inter family substituted), for `ctx.font`.
 */
export function readCanvasFonts(element: Element | null): CanvasFonts {
  if (!element || typeof getComputedStyle === "undefined") {
    return DEFAULT_CANVAS_FONTS;
  }

  const style = getComputedStyle(element);
  const read = (name: string, fallback: string) => {
    const value = style.getPropertyValue(name).trim();

    return value && !value.includes("var(") ? value : fallback;
  };

  return {
    mono: read("--pixxl-font-family-mono", DEFAULT_CANVAS_FONTS.mono),
    sans: read("--pixxl-font-family-sans", DEFAULT_CANVAS_FONTS.sans),
  };
}

/** Shared palette read by the renderers every frame. */
export const canvasPalette: CanvasPalette = createThemeCanvasPalette("light", "violet");

export function applyCanvasPalette(next: CanvasPalette) {
  Object.assign(canvasPalette, next);
}
