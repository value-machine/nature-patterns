import type { GpuPattern } from "@/features/nature-patterns/types/naturePattern.types";

/**
 * Costs of patterns that could not be timed on the reference graphics chip: their time in a
 * software renderer, scaled by a pattern that was timed on both.
 */

/** A pattern timed in the same software renderer run and on the chip. */
export interface TimedReference {
  /** What the app's sentence calls it: "the currents pattern". */
  name: string;
  /** Its time in the software renderer, in milliseconds. */
  softwareMs: number;
  /** Its measured time on the graphics chip, in milliseconds. */
  chipMs: number;
}

/** Closing words of every estimate. */
export const NOT_MEASURED_NOTE = "Not measured on a real graphics chip or a phone.";

/** Opening sentence of an estimate for a pattern that is drawn every frame. */
export const describeEstimatedFrame = (gpuMs: number): string =>
  `About ${gpuMs.toFixed(1)} thousandths of a second to fill an 824 × 889 view on a laptop graphics chip, every frame.`;

/** Software time scaled to the chip, rounded to `decimals`. */
export function scaleToChip(
  softwareMs: number,
  reference: Omit<TimedReference, "name">,
  decimals: number
): number {
  const unit = 10 ** decimals;
  return Math.round((softwareMs / reference.softwareMs) * reference.chipMs * unit) / unit;
}

/** Cost fields of a pattern drawn every frame, estimated from one reference pattern. */
export function estimateFrameCost({
  subject = "this pattern",
  softwareMs,
  reference,
  remark,
}: {
  subject?: string;
  softwareMs: number;
  reference: TimedReference;
  /** Extra sentence before the closing words. */
  remark?: string;
}): Pick<GpuPattern, "gpuMs" | "costNote"> {
  const gpuMs = scaleToChip(softwareMs, reference, 1);
  const sentences = [
    describeEstimatedFrame(gpuMs),
    `That is an estimate: ${subject} was timed in a software renderer only, where it took ${softwareMs} thousandths against ${reference.softwareMs} for ${reference.name}, which takes ${reference.chipMs} on the chip.`,
    remark,
    NOT_MEASURED_NOTE,
  ];
  return { gpuMs, costNote: sentences.filter(Boolean).join(" ") };
}
