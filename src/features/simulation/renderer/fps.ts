import { getCanvasSize } from "@/features/simulation/renderer/canvasSize";
import { canvasPalette } from "@/features/simulation/renderer/palette";

/** Frames are counted over one second… */
export const FPS_WINDOW_MS = 1000;
/** …except for the first reading, so the counter never shows "0 fps" for a second (R2-070). */
export const FIRST_FPS_WINDOW_MS = 250;

export function calculateFps(frameCount: number, elapsedMs: number) {
  return Math.round((frameCount * 1000) / elapsedMs);
}

/** How long to count frames for the next reading (`fps` 0 = no reading yet). */
export function getFpsWindowMs(fps: number) {
  return fps > 0 ? FPS_WINDOW_MS : FIRST_FPS_WINDOW_MS;
}

export function getFpsColor(fps: number) {
  if (fps > 50) return canvasPalette.fpsGood;
  if (fps > 30) return canvasPalette.fpsWarning;
  return canvasPalette.fpsDanger;
}

/** Draws the frame rate top right; nothing before the first reading. */
export function drawFps(ctx: CanvasRenderingContext2D, fps: number) {
  if (fps <= 0) return;

  const fpsText = `${fps} fps`;
  ctx.font = canvasPalette.fpsFont;
  const textWidth = ctx.measureText(fpsText).width;
  ctx.fillStyle = getFpsColor(fps);
  ctx.fillText(fpsText, getCanvasSize(ctx.canvas).width - textWidth - 12, 22);
}
