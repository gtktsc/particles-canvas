import { SITE_LOCALE } from "@/lib/site";

/** Values at or above this magnitude switch to scientific notation. */
export const SCIENTIFIC_THRESHOLD = 100_000;

const MINUS = "−";
const NARROW_NBSP = " ";
const SUPERSCRIPT_DIGITS: Record<string, string> = {
  "-": "⁻",
  "0": "⁰",
  "1": "¹",
  "2": "²",
  "3": "³",
  "4": "⁴",
  "5": "⁵",
  "6": "⁶",
  "7": "⁷",
  "8": "⁸",
  "9": "⁹",
};

const fixedFormats = new Map<number, Intl.NumberFormat>();
const scientificFormats = new Map<number, Intl.NumberFormat>();

function getFixedFormat(decimals: number) {
  let format = fixedFormats.get(decimals);

  if (!format) {
    format = new Intl.NumberFormat(SITE_LOCALE, {
      maximumFractionDigits: decimals,
      minimumFractionDigits: decimals,
    });
    fixedFormats.set(decimals, format);
  }

  return format;
}

function getScientificFormat(decimals: number) {
  let format = scientificFormats.get(decimals);

  if (!format) {
    format = new Intl.NumberFormat(SITE_LOCALE, {
      maximumFractionDigits: decimals,
      minimumFractionDigits: decimals,
      notation: "scientific",
    });
    scientificFormats.set(decimals, format);
  }

  return format;
}

function toTypographicMinus(text: string) {
  return text.replace(/-/g, MINUS);
}

function normalizeZero(value: number, decimals: number) {
  // -0.00 reads as noise in a live readout.
  return Math.abs(value) < 0.5 * 10 ** -decimals ? 0 : value;
}

/** Fixed decimals with grouping and a typographic minus: `−1,234.50`. */
export function formatFixed(value: number, decimals = 0): string {
  if (!Number.isFinite(value)) {
    return "—";
  }

  return toTypographicMinus(
    getFixedFormat(decimals).format(normalizeZero(value, decimals)),
  );
}

/** Scientific notation as `1.52 × 10⁷`. */
export function formatScientific(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) {
    return "—";
  }

  let mantissa = "";
  let exponent = "";

  for (const part of getScientificFormat(decimals).formatToParts(value)) {
    if (part.type === "exponentSeparator") continue;
    if (part.type === "exponentInteger" || part.type === "exponentMinusSign") {
      exponent += part.value;
    } else {
      mantissa += part.value;
    }
  }

  const superscript = [...exponent]
    .map((character) => SUPERSCRIPT_DIGITS[character] ?? character)
    .join("");

  return `${toTypographicMinus(mantissa)}${NARROW_NBSP}×${NARROW_NBSP}10${superscript}`;
}

/** Fixed decimals for everyday magnitudes, scientific notation for huge ones. */
export function formatMeasurement(value: number, decimals = 1): string {
  return Math.abs(value) >= SCIENTIFIC_THRESHOLD
    ? formatScientific(value, 2)
    : formatFixed(value, decimals);
}

/** Appends a unit with a narrow no-break space (`35.3 u/s`). */
export function withUnit(formatted: string, unit?: string): string {
  return unit ? `${formatted}${NARROW_NBSP}${unit}` : formatted;
}

export type VectorLike = { x: number; y: number; z: number };

/** `(12.0, −3.5, 0.0)` with the same decimals on every axis. */
export function formatVector(vector: VectorLike, decimals = 1): string {
  return `(${[vector.x, vector.y, vector.z]
    .map((value) => formatMeasurement(value, decimals))
    .join(", ")})`;
}

/** Decimals implied by a slider step (`0.05` → 2, `10` → 0). */
export function decimalsForStep(step: number): number {
  if (!Number.isFinite(step) || step <= 0) {
    return 0;
  }

  const text = String(step);
  const exponent = /e-(\d+)$/.exec(text);

  if (exponent) {
    return Number(exponent[1]);
  }

  const [, fraction = ""] = text.split(".");

  return fraction.length;
}
