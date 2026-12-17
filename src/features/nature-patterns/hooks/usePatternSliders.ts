import { useMemo } from "react";
import type {
  NaturePattern,
  PatternValues,
} from "@/features/nature-patterns/types/naturePattern.types";
import { formatSliderValue, sliderStep } from "@/features/nature-patterns/services/patternCatalog";

/** Everything one slider input needs to show. */
export interface PatternSliderView {
  key: keyof PatternValues;
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  valueText: string;
}

/** The two sliders of `pattern`, with their current values formatted. */
export function usePatternSliders(
  pattern: NaturePattern,
  values: PatternValues
): PatternSliderView[] {
  return useMemo(
    () =>
      (["a", "b"] as const).map((key) => ({
        key,
        label: pattern[key].label,
        min: pattern[key].min,
        max: pattern[key].max,
        step: sliderStep(pattern[key]),
        value: values[key],
        valueText: formatSliderValue(values[key], pattern[key]),
      })),
    [pattern, values]
  );
}
