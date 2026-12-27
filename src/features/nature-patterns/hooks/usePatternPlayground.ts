import { useCallback, useState } from "react";
import type {
  NaturePattern,
  PatternValues,
} from "@/features/nature-patterns/types/naturePattern.types";
import {
  DEFAULT_PATTERN_ID,
  NATURE_PATTERNS,
  SELECTABLE_PATTERNS,
  findPattern,
  findPatternGroup,
  isMovingPattern,
  listPatternModes,
} from "@/features/nature-patterns/services/patternCatalog";
import { getSharedPatternRenderer } from "@/features/nature-patterns/services/webgl2PatternRenderer";
import { usePrefersReducedMotion } from "@/shared/hooks/usePrefersReducedMotion";

const startValues = (): Record<string, PatternValues> =>
  Object.fromEntries(SELECTABLE_PATTERNS.map((p) => [p.id, { a: p.a.initial, b: p.b.initial }]));

export interface PatternPlayground {
  patterns: readonly NaturePattern[];
  pattern: NaturePattern;
  /** The thumbnail the chosen pattern or mode belongs to. */
  group: NaturePattern;
  /** The group's mode switch: the group then its modes; empty when it has none. */
  modes: readonly NaturePattern[];
  values: PatternValues;
  paused: boolean;
  /** Whether the pattern moves, so there is something to pause. */
  canPause: boolean;
  select: (id: string) => void;
  setValues: (values: PatternValues) => void;
  /** Sets both sliders; a simulation starts over so the new values grow from scratch. */
  applyPreset: (values: PatternValues) => void;
  reset: () => void;
  togglePause: () => void;
}

/**
 * Which pattern or mode is chosen, the slider values of every one (kept while you look at others)
 * and pause. Starts paused when the visitor prefers reduced motion.
 */
export function usePatternPlayground(): PatternPlayground {
  const reducedMotion = usePrefersReducedMotion();
  const [currentId, setCurrentId] = useState(DEFAULT_PATTERN_ID);
  const [valuesById, setValuesById] = useState(startValues);
  const [pausedChoice, setPausedChoice] = useState<boolean | null>(null);
  const paused = pausedChoice ?? reducedMotion;
  const pattern = findPattern(currentId);
  const group = findPatternGroup(currentId);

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
    group,
    modes: listPatternModes(group),
    values: valuesById[currentId],
    paused,
    canPause: isMovingPattern(pattern),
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
