import { describe, expect, it } from "vitest";
import {
  decimalsForStep,
  formatFixed,
  formatMeasurement,
  formatScientific,
  formatVector,
  withUnit,
} from "@/lib/format";

const NARROW_NBSP = " ";

describe("number formatting", () => {
  it("uses fixed decimals, grouping and a typographic minus", () => {
    expect(formatFixed(1234.5, 2)).toBe("1,234.50");
    expect(formatFixed(-3.25, 1)).toBe("−3.3");
    expect(formatFixed(42)).toBe("42");
  });

  it("never shows a negative zero", () => {
    expect(formatFixed(-0.0004, 2)).toBe("0.00");
    expect(formatFixed(-0, 0)).toBe("0");
  });

  it("shows a dash for values that are not finite", () => {
    expect(formatFixed(Number.NaN, 1)).toBe("—");
    expect(formatScientific(Number.POSITIVE_INFINITY)).toBe("—");
  });

  it("writes scientific notation with superscript exponents", () => {
    expect(formatScientific(15_200_000, 2)).toBe(`1.52${NARROW_NBSP}×${NARROW_NBSP}10⁷`);
    expect(formatScientific(-0.00031, 1)).toBe(`−3.1${NARROW_NBSP}×${NARROW_NBSP}10⁻⁴`);
  });

  it("switches to scientific notation only for huge measurements", () => {
    expect(formatMeasurement(99_999.94)).toBe("99,999.9");
    expect(formatMeasurement(123_456)).toBe(`1.23${NARROW_NBSP}×${NARROW_NBSP}10⁵`);
  });

  it("joins units with a narrow no-break space", () => {
    expect(withUnit("35.3", "u/s")).toBe(`35.3${NARROW_NBSP}u/s`);
    expect(withUnit("12")).toBe("12");
  });

  it("formats vectors with the same decimals on every axis", () => {
    expect(formatVector({ x: 12, y: -3.5, z: 0 })).toBe("(12.0, −3.5, 0.0)");
  });

  it("derives slider decimals from the step", () => {
    expect(decimalsForStep(10)).toBe(0);
    expect(decimalsForStep(0.05)).toBe(2);
    expect(decimalsForStep(1e-7)).toBe(7);
    expect(decimalsForStep(0)).toBe(0);
  });
});
