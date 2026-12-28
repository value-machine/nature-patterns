import type { NaturePattern } from "@/features/nature-patterns/types/naturePattern.types";
import { whenNearView } from "@/features/nature-patterns/thumbnail-painting/services/nearView";
import { createThumbnailJob } from "@/features/nature-patterns/thumbnail-painting/services/thumbnailJob";
import { createTurnQueue } from "@/features/nature-patterns/thumbnail-painting/services/turnQueue";

/** One queue for the whole page, so only one thumbnail is worked on at a time. */
const thumbnailQueue = createTurnQueue();

/**
 * Paints a still picture of `pattern` once, when `canvas` comes near view and its turn has come.
 * Returns a function that calls it off.
 */
export function paintThumbnailWhenNear(
  canvas: HTMLCanvasElement,
  pattern: NaturePattern
): () => void {
  let cancelJob: (() => void) | undefined;
  const cancelWatch = whenNearView(canvas, () => {
    cancelJob = thumbnailQueue.add(createThumbnailJob(canvas, pattern));
  });
  return () => {
    cancelWatch();
    cancelJob?.();
  };
}
