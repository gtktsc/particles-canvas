/**
 * The canvas backing store is `cssSize × pixelRatio` device pixels and the
 * renderers draw in CSS pixels (the context is scaled by the ratio each
 * frame). This module keeps the ratio per canvas so every renderer can ask
 * for the drawing size in CSS pixels.
 */
type SizedCanvas = { height: number; width: number };

const pixelRatios = new WeakMap<SizedCanvas, number>();

/** Device pixels per CSS pixel are capped: past 2× the fill cost grows faster than sharpness. */
export const MAX_PIXEL_RATIO = 2;

export function clampPixelRatio(ratio: number | undefined): number {
  if (!ratio || !Number.isFinite(ratio) || ratio <= 0) {
    return 1;
  }

  return Math.min(MAX_PIXEL_RATIO, ratio);
}

export function getCanvasPixelRatio(canvas: SizedCanvas): number {
  return pixelRatios.get(canvas) ?? 1;
}

/** Drawing size in CSS pixels. */
export function getCanvasSize(canvas: SizedCanvas): { height: number; width: number } {
  const ratio = getCanvasPixelRatio(canvas);

  return { height: canvas.height / ratio, width: canvas.width / ratio };
}

/**
 * Sizes the backing store for a CSS box and remembers the ratio. Returns
 * `true` when the backing store changed (the canvas is cleared then).
 */
export function resizeCanvas(
  canvas: SizedCanvas,
  cssWidth: number,
  cssHeight: number,
  devicePixelRatio: number,
): boolean {
  const ratio = clampPixelRatio(devicePixelRatio);
  const width = Math.max(1, Math.round(cssWidth * ratio));
  const height = Math.max(1, Math.round(cssHeight * ratio));

  pixelRatios.set(canvas, ratio);

  if (canvas.width === width && canvas.height === height) {
    return false;
  }

  canvas.width = width;
  canvas.height = height;

  return true;
}
