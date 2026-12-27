import type { GpuPattern } from "@/features/nature-patterns/types/naturePattern.types";

/**
 * Cost fields of a pattern whose code changed after it was measured on the reference chip: the old
 * figure times how much longer the new code takes in a software renderer (both timed in one run).
 *
 * TODO: three older estimates word the same idea themselves (`estimateCanopyCost` in
 * `crown-canopy`, `estimateSnowflakeCost` in `snowflake-growth`, `WAVES_COST_NOTE` in
 * `wind-waves`); fold them in here when those files are next open (lap improve-weak-patterns D5).
 */
export function estimateReworkedCost(
  measuredBeforeMs: number,
  timesSlower: number
): Pick<GpuPattern, "gpuMs" | "costNote"> {
  const gpuMs = Math.round(measuredBeforeMs * timesSlower * 10) / 10;
  return {
    gpuMs,
    costNote: `About ${gpuMs.toFixed(1)} thousandths of a second to fill an 824 × 889 view on a laptop graphics chip, every frame. That is an estimate: an earlier version of this pattern took ${measuredBeforeMs.toFixed(2)} on the chip, and this one takes about ${timesSlower.toFixed(1)} times as long in a software renderer. Not measured on a real graphics chip or a phone. Stored as a picture: about 0.04.`,
  };
}
