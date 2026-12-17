import { useEffect, useRef } from "react";
import type { NaturePattern } from "@/features/nature-patterns/types/naturePattern.types";
import { getSharedPatternRenderer } from "@/features/nature-patterns/services/webgl2PatternRenderer";
import {
  paintCpuPattern,
  warmUpSimulation,
} from "@/features/nature-patterns/services/patternPainting";

/** Seconds into the animation that thumbnails show. */
const THUMBNAIL_TIME = 5;

/** Paints a still thumbnail of `pattern` at its start values, once. */
export function usePatternThumbnail(
  pattern: NaturePattern
): React.RefObject<HTMLCanvasElement | null> {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const values = { a: pattern.a.initial, b: pattern.b.initial };
    if (pattern.kind === "cpu") {
      paintCpuPattern(canvas, pattern, values);
      return;
    }
    const renderer = getSharedPatternRenderer();
    if (!renderer) return;
    warmUpSimulation(renderer, pattern, values);
    renderer.draw(canvas, pattern, { span: pattern.span, ...values, time: THUMBNAIL_TIME });
  }, [pattern]);
  return canvasRef;
}
