import { useCallback, useState } from "react";
import type {
  NaturePattern,
  PatternValues,
} from "@/features/nature-patterns/types/naturePattern.types";
import {
  DEFAULT_PATTERN_ID,
  NATURE_PATTERNS,
  findPattern,
} from "@/features/nature-patterns/services/patternCatalog";
import { getSharedPatternRenderer } from "@/features/nature-patterns/services/webgl2PatternRenderer";
import { usePrefersReducedMotion } from "@/shared/hooks/usePrefersReducedMotion";

const startValues = (): Record<string, PatternValues> =>
  Object.fromEntries(NATURE_PATTERNS.map((p) => [p.id, { a: p.a.initial, b: p.b.initial }]));

export interface PatternPlayground {
  patterns: readonly NaturePattern[];
  pattern: NaturePattern;
  values: PatternValues;
  paused: boolean;
  select: (id: string) => void;
  setValues: (values: PatternValues) => void;
  /** Sets both sliders; a simulation starts over so the new values grow from scratch. */
  applyPreset: (values: PatternValues) => void;
  reset: () => void;
  togglePause: () => void;
}

/**
 * Which pattern is chosen, the slider values of every pattern (kept while you look at others)
 * and pause. Starts paused when the visitor prefers reduced motion.
 */
export function usePatternPlayground(): PatternPlayground {
  const reducedMotion = usePrefersReducedMotion();
  const [currentId, setCurrentId] = useState(DEFAULT_PATTERN_ID);
  const [valuesById, setValuesById] = useState(startValues);
  const [pausedChoice, setPausedChoice] = useState<boolean | null>(null);
  const paused = pausedChoice ?? reducedMotion;
  const pattern = findPattern(currentId);

  const setValues = useCallback(
    (values: PatternValues) => setValuesById((prev) => ({ ...prev, [currentId]: values })),
    [currentId]
  );
  const restartSimulation = useCallback(() => {
    if (pattern.kind === "gpu" && pattern.simulation)
      getSharedPatternRenderer()?.resetSimulation(pattern);
  }, [pattern]);

  return {
    patterns: NATURE_PATTERNS,
    pattern,
    values: valuesById[currentId],
    paused,
    select: setCurrentId,
    setValues,
    applyPreset: (values) => {
      restartSimulation();
      setValues(values);
    },
    reset: () => {
      restartSimulation();
      setValues({ a: pattern.a.initial, b: pattern.b.initial });
    },
    togglePause: () => setPausedChoice(!paused),
  };
}
