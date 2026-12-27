import { useCallback, useEffect, useRef, useState } from "react";
import type {
  NaturePattern,
  PatternValues,
} from "@/features/nature-patterns/types/naturePattern.types";
import {
  NATURE_PATTERNS,
  findPattern,
  findPatternGroup,
  isMovingPattern,
  listPatternModes,
  startValues,
} from "@/features/nature-patterns/services/patternCatalog";
import { buildPatternLink } from "@/features/nature-patterns/pattern-link/api/patternLink";
import { usePatternAddress } from "@/features/nature-patterns/hooks/usePatternAddress";
import { getSharedPatternRenderer } from "@/features/nature-patterns/services/webgl2PatternRenderer";
import { usePrefersReducedMotion } from "@/shared/hooks/usePrefersReducedMotion";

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
  /** The full address of the picture on the stage. */
  getLink: () => string;
}

/**
 * Which pattern or mode is chosen and its slider values (both in the page address; the values are
 * kept while you look at others) and pause. Starts paused when the visitor prefers reduced motion.
 */
export function usePatternPlayground(): PatternPlayground {
  const reducedMotion = usePrefersReducedMotion();
  const { id, values, arrival, open, setValues } = usePatternAddress();
  const lastValues = useRef(new Map<string, PatternValues>());
  const [pausedChoice, setPausedChoice] = useState<boolean | null>(null);
  const paused = pausedChoice ?? reducedMotion;
  const pattern = findPattern(id);
  const group = findPatternGroup(id);

  const restartSimulation = useCallback(() => {
    if (pattern.kind === "gpu" && pattern.simulation)
      getSharedPatternRenderer()?.resetSimulation(pattern);
  }, [pattern]);

  // The thumbnail already grew the simulation at its start values; a link must show its own.
  useEffect(() => {
    if (arrival !== null) restartSimulation();
  }, [arrival, restartSimulation]);

  // Also covers leaving by Back or a link, which never pass through `select`.
  useEffect(() => {
    lastValues.current.set(id, values);
  }, [id, values]);

  const select = (nextId: string): void => {
    if (nextId === id) return;
    const next = findPattern(nextId);
    open({ id: next.id, values: lastValues.current.get(next.id) ?? startValues(next) });
  };

  return {
    patterns: NATURE_PATTERNS,
    pattern,
    group,
    modes: listPatternModes(group),
    values,
    paused,
    canPause: isMovingPattern(pattern),
    select,
    setValues,
    applyPreset: (values) => {
      restartSimulation();
      setValues(values);
    },
    reset: () => {
      restartSimulation();
      setValues(startValues(pattern));
    },
    togglePause: () => setPausedChoice(!paused),
    getLink: () => new URL(buildPatternLink({ id, values }), window.location.href).href,
  };
}
