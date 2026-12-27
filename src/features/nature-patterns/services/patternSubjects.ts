import type {
  NaturePattern,
  PatternSubject,
} from "@/features/nature-patterns/types/naturePattern.types";

/** A choice above the thumbnails: one subject, or all of them. */
export type PatternSubjectFilter = "all" | PatternSubject;

const FILTER_LABEL: Record<PatternSubjectFilter, string> = {
  all: "All",
  sky: "Sky",
  water: "Water",
  ground: "Ground and rock",
  plants: "Plants",
  animals: "Animals",
  ice: "Ice",
};

/** The filter buttons, in the order shown. */
export const PATTERN_SUBJECT_FILTERS = (Object.keys(FILTER_LABEL) as PatternSubjectFilter[]).map(
  (value) => ({ value, label: FILTER_LABEL[value] })
);

/** Whether `pattern` stays visible while `filter` is chosen. */
export function matchesSubjectFilter(
  pattern: NaturePattern,
  filter: PatternSubjectFilter
): boolean {
  return filter === "all" || pattern.subject === filter;
}
