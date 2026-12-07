"use client";

import { Label, Slider } from "@pixxl-tools/components";
import { useId } from "react";
import { decimalsForStep, formatFixed, withUnit } from "@/lib/format";

type ValueSliderProps = {
  disabled?: boolean;
  label: string;
  max: number;
  min: number;
  onValueChange: (_value: number) => void;
  step: number;
  unit?: string;
  value: number;
};

/** Labelled slider with its formatted value (also its `aria-valuetext`). */
export function ValueSlider({
  disabled = false,
  label,
  max,
  min,
  onValueChange,
  step,
  unit,
  value,
}: ValueSliderProps) {
  const id = useId();
  const text = withUnit(formatFixed(value, decimalsForStep(step)), unit);

  return (
    <div className="site-slider" data-disabled={disabled || undefined}>
      <div className="site-slider-header">
        <Label htmlFor={id}>{label}</Label>
        <output className="site-slider-value" htmlFor={id}>
          {text}
        </output>
      </div>
      <Slider
        aria-valuetext={text}
        disabled={disabled}
        id={id}
        max={max}
        min={min}
        onValueChange={onValueChange}
        step={step}
        value={value}
      />
    </div>
  );
}
