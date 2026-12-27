/** How far outside the visible area an element already counts as near. */
const NEAR_VIEW_MARGIN = "300px";

/** What to do when a watched element comes near view. */
const nearActions = new Map<Element, () => void>();
let nearObserver: IntersectionObserver | undefined;

/** One observer watches every element, so those near view are reported in page order. */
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
export function whenNearView(element: Element, onNear: () => void): () => void {
  if (typeof IntersectionObserver !== "function") {
    onNear();
    return () => undefined;
  }
  nearActions.set(element, onNear);
  getNearObserver().observe(element);
  return () => stopWatching(element);
}
