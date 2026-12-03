/**
 * Scales the scene with the canvas (R2-053).
 *
 * The projection works in CSS pixels around the canvas centre, so at zoom 1
 * the default 400-unit box is ~270 px wide whatever the canvas size: a third
 * of a desktop canvas, with 2–3 px particles. The frame loop multiplies the
 * user's zoom by this fit factor, so the box, the particles, the vectors and
 * the selection box keep the share of the canvas they have on a ~340 px
 * phone canvas (the box fills about 80 % of the shorter side).
 */

/** Shorter canvas side, in CSS pixels, at which the fit factor is 1. */
export const SCENE_REFERENCE_SIZE = 340;
/** Small canvases shrink the scene a little, never below this. */
export const MIN_SCENE_FIT = 0.75;
/** Very large canvases stop growing the scene here. */
export const MAX_SCENE_FIT = 3;

export function getSceneFitScale(width: number, height: number): number {
  const side = Math.min(width, height);

  if (!Number.isFinite(side) || side <= 0) {
    return 1;
  }

  return Math.min(MAX_SCENE_FIT, Math.max(MIN_SCENE_FIT, side / SCENE_REFERENCE_SIZE));
}
