import type {
  PatternSlider,
  PatternValues,
} from "@/features/nature-patterns/types/naturePattern.types";
import {
  DEFAULT_PATTERN_ID,
  SELECTABLE_PATTERNS,
  findPattern,
  startValues,
} from "@/features/nature-patterns/services/patternCatalog";

/** One picture a link can point at: a pattern or mode and its slider values. */
export interface LinkedPattern {
  id: string;
  values: PatternValues;
}

/** Drops the noise digits of floating-point steps (0.05979999999999999), which would fill a link. */
function trimDigits(value: number): number {
  return Number(value.toPrecision(6));
}

/**
 * The value a slider can really have for `text`: the start value when it is no number, the nearest
 * end when it is out of range, and a whole step when the slider has a set step (the maths of such
 * a pattern may not work in between).
 */
function readSliderValue(text: string | null, slider: PatternSlider): number {
  const value = text?.trim() ? Number(text) : NaN;
  if (!Number.isFinite(value)) return slider.initial;
  const { min, max, step } = slider;
  const inRange = Math.min(max, Math.max(min, value));
  if (step === undefined) return trimDigits(inRange);
  const steps = Math.min(Math.round((inRange - min) / step), Math.floor((max - min) / step + 1e-9));
  return trimDigits(min + steps * step);
}

/** Reads the query part of an address. Anything unusable falls back, so every link shows a picture. */
export function readPatternLink(search: string): LinkedPattern {
  const params = new URLSearchParams(search);
  const known = SELECTABLE_PATTERNS.find((p) => p.id === params.get("pattern"));
  if (!known) {
    // Slider values without a pattern we know belong to some other picture.
    return { id: DEFAULT_PATTERN_ID, values: startValues(findPattern(DEFAULT_PATTERN_ID)) };
  }
  return {
    id: known.id,
    values: {
      a: readSliderValue(params.get("a"), known.a),
      b: readSliderValue(params.get("b"), known.b),
    },
  };
}

/** Writes the query part of an address, with its `?`. */
export function buildPatternLink({ id, values }: LinkedPattern): string {
  const params = new URLSearchParams({
    pattern: id,
    a: String(trimDigits(values.a)),
    b: String(trimDigits(values.b)),
  });
  return `?${params.toString()}`;
}
