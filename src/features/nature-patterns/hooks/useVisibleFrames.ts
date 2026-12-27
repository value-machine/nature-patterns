import { useEffect, useLayoutEffect, useRef } from "react";

/**
 * Calls `onFrame` with the time (ms) on every animation frame while the element is on or near
 * the screen. The latest `onFrame` is used, so it need not be stable.
 */
export function useVisibleFrames(
  elementRef: React.RefObject<HTMLElement | null>,
  onFrame: (now: number) => void
): void {
  const latest = useRef(onFrame);
  useLayoutEffect(() => {
    latest.current = onFrame;
  });
  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;
    let visible = true;
    const io =
      typeof IntersectionObserver === "function"
        ? new IntersectionObserver(([entry]) => (visible = entry.isIntersecting), {
            rootMargin: "60px",
          })
        : null;
    io?.observe(element);
    let frame = 0;
    // Schedule the next frame only after this one worked, so a broken pattern stops the loop
    // (its error reaches the error reporter once) instead of failing 60 times a second.
    const tick = (): void => {
      if (visible) latest.current(performance.now());
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      io?.disconnect();
    };
  }, [elementRef]);
}
