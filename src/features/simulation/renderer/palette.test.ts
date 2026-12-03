import { describe, expect, it } from "vitest";
import {
  applyCanvasPalette,
  canvasPalette,
  createCanvasPalette,
  createThemeCanvasPalette,
  hexToRgbChannels,
  rgba,
} from "@/features/simulation/renderer/palette";

describe("canvas palette", () => {
  it("converts hex tokens to rgb channels", () => {
    expect(hexToRgbChannels("#7143d4")).toBe("113, 67, 212");
    expect(hexToRgbChannels("#fff")).toBe("255, 255, 255");
    expect(hexToRgbChannels("#11223380")).toBe("17, 34, 51");
    expect(hexToRgbChannels("not a color")).toBe("128, 128, 128");
    expect(rgba("1, 2, 3", 0.5)).toBe("rgba(1, 2, 3, 0.5)");
  });

  it("maps semantic tokens onto canvas roles", () => {
    const palette = createCanvasPalette({
      danger: "#ff0000",
      info: "#0000ff",
      surface: "#ffffff",
      "text-muted": "#808080",
    });

    expect(palette.canvasBackground).toBe("#ffffff");
    expect(palette.particleProton).toBe("rgba(255, 0, 0, 1)");
    expect(palette.particleElectron).toBe("rgba(0, 0, 255, 1)");
    expect(palette.particleNeutron).toBe("rgba(128, 128, 128, 1)");
  });

  it("follows the theme: light and dark differ, every role is filled", () => {
    const light = createThemeCanvasPalette("light", "violet");
    const dark = createThemeCanvasPalette("dark", "violet");

    expect(light.canvasBackground).not.toBe(dark.canvasBackground);
    expect(light.particleProton).not.toBe(dark.particleProton);

    for (const palette of [light, dark]) {
      for (const [role, value] of Object.entries(palette)) {
        expect(value, role).toMatch(/\S/);
        expect(value, role).not.toContain("undefined");
      }
    }
  });

  it("updates the shared palette in place for the renderers", () => {
    const original = { ...canvasPalette };
    const dark = createThemeCanvasPalette("dark", "violet");

    applyCanvasPalette(dark);
    expect(canvasPalette.canvasBackground).toBe(dark.canvasBackground);

    applyCanvasPalette(original);
    expect(canvasPalette.canvasBackground).toBe(original.canvasBackground);
  });
});
