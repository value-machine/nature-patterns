/** Two software-renderer timings and what the reference costs on the measured graphics chip. */
export interface SoftwareTiming {
  /** This pattern in the software renderer, in milliseconds. */
  softwareMs: number;
  /** A pattern that was measured on the chip, in the same software renderer. */
  referenceSoftwareMs: number;
  /** What that reference pattern takes on the chip. */
  referenceMs: number;
}

/**
 * Cost on the graphics chip of a pattern that could only be timed in a software renderer: its
 * time there, scaled by a pattern that was measured on both. Rounded to `decimals`.
 */
export function scaleSoftwareTiming(
  { softwareMs, referenceSoftwareMs, referenceMs }: SoftwareTiming,
  decimals: number
): number {
  const factor = 10 ** decimals;
  return Math.round((softwareMs / referenceSoftwareMs) * referenceMs * factor) / factor;
}

/**
 * The cost sentence of an estimated pattern (`costNote`); `how` says, in whole sentences, what
 * was timed and against what, so nobody takes the figure for a measurement.
 */
export function describeEstimatedCost(gpuMs: number, how: string): string {
  return (
    `About ${gpuMs.toFixed(1)} thousandths of a second to fill an 824 × 889 view on a laptop graphics chip, every frame. ` +
    `That is an estimate: ${how} Not measured on a real graphics chip or a phone.`
  );
}

/**
 * Cost fields of a pattern whose code changed after it was measured on the reference chip: the old
 * figure times how much longer the new code takes in a software renderer (both timed in one run).
 */
export function estimateReworkedCost(
  measuredBeforeMs: number,
  timesSlower: number
): { gpuMs: number; costNote: string } {
  const gpuMs = Math.round(measuredBeforeMs * timesSlower * 10) / 10;
  const how = `an earlier version of this pattern took ${measuredBeforeMs.toFixed(2)} on the chip, and this one takes about ${timesSlower.toFixed(1)} times as long in a software renderer.`;
  return {
    gpuMs,
    costNote: `${describeEstimatedCost(gpuMs, how)} Stored as a picture: about 0.04.`,
  };
}
