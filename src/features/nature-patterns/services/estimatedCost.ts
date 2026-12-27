/**
 * Cost figures for patterns that could not be timed on the reference graphics chip: the time in a
 * software renderer, scaled by a pattern that was timed on both.
 */

/** A pattern timed in the software renderer and on the reference chip, both in thousandths of a second. */
export interface CostYardstick {
  softwareMs: number;
  chipMs: number;
}

/** What a software-renderer time would be on the reference chip, rounded to `decimals`. */
export function estimateChipMs(
  softwareMs: number,
  yardstick: CostYardstick,
  decimals: number
): number {
  const factor = 10 ** decimals;
  return Math.round((softwareMs / yardstick.softwareMs) * yardstick.chipMs * factor) / factor;
}

/**
 * The cost line of an estimate for filling the view: the figure, how it was made (`timing`
 * finishes "where it took …") and what was never measured.
 */
export function describeEstimatedFill(
  gpuMs: number,
  timing: string,
  subject: "pattern" | "mode" = "pattern"
): string {
  return `About ${gpuMs.toFixed(1)} thousandths of a second to fill an 824 × 889 view on a laptop graphics chip, every frame. That is an estimate: this ${subject} was timed in a software renderer only, where it took ${timing} Not measured on a real graphics chip or a phone.`;
}
