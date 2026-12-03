import { describe, expect, it } from "vitest";
import {
  calculateFps,
  drawFps,
  FIRST_FPS_WINDOW_MS,
  FPS_WINDOW_MS,
  getFpsColor,
  getFpsWindowMs,
} from "@/features/simulation/renderer/fps";
import { canvasPalette } from "@/features/simulation/renderer/palette";

describe("fps renderer", () => {
  it("calculates rounded fps", () => {
    expect(calculateFps(61, 1000)).toBe(61);
  });

  it("takes the first reading after a quarter second, then every second (R2-070)", () => {
    expect(getFpsWindowMs(0)).toBe(FIRST_FPS_WINDOW_MS);
    expect(getFpsWindowMs(58)).toBe(FPS_WINDOW_MS);
    expect(FIRST_FPS_WINDOW_MS).toBeLessThan(FPS_WINDOW_MS);
  });

  it("draws nothing before the first reading instead of a red \"0 fps\"", () => {
    const calls: string[] = [];
    const ctx = {
      canvas: { height: 100, width: 200 },
      fillText: (text: string) => calls.push(text),
      measureText: () => ({ width: 40 }),
    } as unknown as CanvasRenderingContext2D;

    drawFps(ctx, 0);
    expect(calls).toEqual([]);
    drawFps(ctx, 60);
    expect(calls).toEqual(["60 fps"]);
  });

  it("maps fps to status colors", () => {
    expect(getFpsColor(60)).toBe(canvasPalette.fpsGood);
    expect(getFpsColor(40)).toBe(canvasPalette.fpsWarning);
    expect(getFpsColor(20)).toBe(canvasPalette.fpsDanger);
  });
});
