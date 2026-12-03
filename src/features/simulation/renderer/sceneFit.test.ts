import { describe, expect, it } from "vitest";
import {
  getSceneFitScale,
  MAX_SCENE_FIT,
  MIN_SCENE_FIT,
  SCENE_REFERENCE_SIZE,
} from "@/features/simulation/renderer/sceneFit";

describe("getSceneFitScale (R2-053)", () => {
  it("is 1 at the reference size, measured on the shorter side", () => {
    expect(getSceneFitScale(SCENE_REFERENCE_SIZE, 900)).toBe(1);
    expect(getSceneFitScale(900, SCENE_REFERENCE_SIZE)).toBe(1);
  });

  it("grows the scene on a desktop canvas instead of leaving a 270 px box", () => {
    // the reviewer's 840 × 675 canvas at 1280: the box was ~32 % of the width
    const fit = getSceneFitScale(840, 675);
    expect(fit).toBeCloseTo(675 / SCENE_REFERENCE_SIZE);
    expect(270 * fit).toBeGreaterThan(0.75 * 675);
  });

  it("stays within its bounds", () => {
    expect(getSceneFitScale(120, 100)).toBe(MIN_SCENE_FIT);
    expect(getSceneFitScale(4000, 3000)).toBe(MAX_SCENE_FIT);
  });

  it("falls back to 1 before the canvas has a size", () => {
    expect(getSceneFitScale(0, 0)).toBe(1);
    expect(getSceneFitScale(Number.NaN, 300)).toBe(1);
  });
});
