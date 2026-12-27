import { useState } from "react";
import type { NaturePattern } from "@/features/nature-patterns/types/naturePattern.types";
import {
  PATTERN_SUBJECT_FILTERS,
  matchesSubjectFilter,
  type PatternSubjectFilter,
} from "@/features/nature-patterns/services/patternSubjects";

export interface PatternSubjectFilterState {
  filters: typeof PATTERN_SUBJECT_FILTERS;
  filter: PatternSubjectFilter;
  setFilter: (filter: PatternSubjectFilter) => void;
  isShown: (pattern: NaturePattern) => boolean;
}

/** Which subject the thumbnail grid shows; starts with all of them. */
export function usePatternSubjectFilter(): PatternSubjectFilterState {
  const [filter, setFilter] = useState<PatternSubjectFilter>("all");
  return {
    filters: PATTERN_SUBJECT_FILTERS,
    filter,
    setFilter,
    isShown: (pattern) => matchesSubjectFilter(pattern, filter),
  };
}
