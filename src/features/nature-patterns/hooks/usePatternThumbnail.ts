import { useEffect, useRef } from "react";
import type { NaturePattern } from "@/features/nature-patterns/types/naturePattern.types";
import { createThumbnailJob } from "@/features/nature-patterns/services/patternPainting";
import { createTurnQueue } from "@/features/nature-patterns/services/turnQueue";

/** How far outside the visible area a thumbnail already counts as near. */
const NEAR_VIEW_MARGIN = "300px";

/** One queue for the whole page, so only one thumbnail is worked on at a time. */
const thumbnailQueue = createTurnQueue();

/** What to do when a watched thumbnail comes near view. */
const nearActions = new Map<Element, () => void>();
let nearObserver: IntersectionObserver | undefined;

/** One observer watches every thumbnail, so those near view are reported in page order. */
function getNearObserver(): IntersectionObserver {
  nearObserver ??= new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) if (isIntersecting) comeNear(target);
    },
    // The page scrolls inside an element: `scrollMargin` reaches past its edge, `rootMargin` does not.
    { rootMargin: NEAR_VIEW_MARGIN, scrollMargin: NEAR_VIEW_MARGIN }
  );
  return nearObserver;
}

function stopWatching(element: Element): void {
  nearActions.delete(element);
  nearObserver?.unobserve(element);
}

function comeNear(element: Element): void {
  const action = nearActions.get(element);
  stopWatching(element);
  action?.();
}

/** Calls `onNear` once, when `element` comes near view (at once without IntersectionObserver). */
function whenNearView(element: Element, onNear: () => void): () => void {
  if (typeof IntersectionObserver !== "function") {
    onNear();
    return () => undefined;
  }
  nearActions.set(element, onNear);
  getNearObserver().observe(element);
  return () => stopWatching(element);
}

/** Paints a still thumbnail of `pattern` once, when it comes near view and its turn has come. */
export function usePatternThumbnail(
  pattern: NaturePattern
): React.RefObject<HTMLCanvasElement | null> {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let cancelJob: (() => void) | undefined;
    const cancelWatch = whenNearView(canvas, () => {
      cancelJob = thumbnailQueue.add(createThumbnailJob(canvas, pattern));
    });
    return () => {
      cancelWatch();
      cancelJob?.();
    };
  }, [pattern]);
  return canvasRef;
}
