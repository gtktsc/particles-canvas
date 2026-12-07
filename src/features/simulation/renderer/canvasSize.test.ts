import { describe, expect, it } from "vitest";
import {
  clampPixelRatio,
  getCanvasPixelRatio,
  getCanvasSize,
  MAX_PIXEL_RATIO,
  resizeCanvas,
} from "@/features/simulation/renderer/canvasSize";

const createCanvas = () => ({ height: 150, width: 300 });

describe("canvas backing store", () => {
  it("clamps the device pixel ratio", () => {
    expect(clampPixelRatio(undefined)).toBe(1);
    expect(clampPixelRatio(0)).toBe(1);
    expect(clampPixelRatio(Number.NaN)).toBe(1);
    expect(clampPixelRatio(1.5)).toBe(1.5);
    expect(clampPixelRatio(3)).toBe(MAX_PIXEL_RATIO);
  });

  it("sizes the backing store in device pixels and reports CSS pixels", () => {
    const canvas = createCanvas();

    expect(resizeCanvas(canvas, 640, 360.4, 2)).toBe(true);
    expect(canvas).toEqual({ height: 721, width: 1280 });
    expect(getCanvasPixelRatio(canvas)).toBe(2);
    expect(getCanvasSize(canvas)).toEqual({ height: 360.5, width: 640 });
  });

  it("only touches the canvas when the size changes", () => {
    const canvas = createCanvas();

    resizeCanvas(canvas, 100, 50, 1);
    expect(resizeCanvas(canvas, 100, 50, 1)).toBe(false);
    expect(resizeCanvas(canvas, 100, 50, 2)).toBe(true);
  });

  it("treats unknown canvases as 1× and never goes below one pixel", () => {
    const canvas = createCanvas();

    expect(getCanvasSize(canvas)).toEqual({ height: 150, width: 300 });
    resizeCanvas(canvas, 0, 0, 1);
    expect(canvas).toEqual({ height: 1, width: 1 });
  });
});
