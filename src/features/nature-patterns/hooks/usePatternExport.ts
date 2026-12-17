import { useMemo, useState } from "react";
import type {
  NaturePattern,
  PatternValues,
} from "@/features/nature-patterns/types/naturePattern.types";
import {
  buildPatternExport,
  listPatternExportFormats,
  type PatternExportFormat,
  type PatternExportOption,
} from "@/features/nature-patterns/pattern-export/api/patternExport";

export interface PatternExportState {
  formats: PatternExportOption[];
  format: PatternExportFormat;
  setFormat: (format: PatternExportFormat) => void;
  code: string;
}

/**
 * The copyable code of `pattern` at the current slider `values`, in the chosen format. The chosen
 * format is kept across patterns; one a pattern lacks falls back to its first.
 */
export function usePatternExport(
  pattern: NaturePattern,
  values: PatternValues
): PatternExportState {
  const [chosen, setFormat] = useState<PatternExportFormat>("glsl");
  const formats = listPatternExportFormats(pattern);
  const format = formats.some((f) => f.value === chosen) ? chosen : formats[0].value;
  const code = useMemo(
    () => buildPatternExport(pattern, values, format),
    [pattern, values, format]
  );
  return { formats, format, setFormat, code };
}
