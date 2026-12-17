import { useMemo } from "react";
import type { NaturePattern } from "@/features/nature-patterns/types/naturePattern.types";
import {
  getPatternSourceCode,
  type PatternSourceCode,
} from "@/features/nature-patterns/services/patternSourceCode";

/** The copyable source of `pattern` (see `getPatternSourceCode`). */
export function usePatternSourceCode(pattern: NaturePattern): PatternSourceCode {
  return useMemo(() => getPatternSourceCode(pattern), [pattern]);
}
