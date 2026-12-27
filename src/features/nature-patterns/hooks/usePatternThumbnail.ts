import { useEffect, useRef } from "react";
import type { NaturePattern } from "@/features/nature-patterns/types/naturePattern.types";
import { paintThumbnailWhenNear } from "@/features/nature-patterns/thumbnail-painting/api/thumbnailPainting";

/** Paints a still thumbnail of `pattern` once, when it comes near view. */
export function usePatternThumbnail(
  pattern: NaturePattern
): React.RefObject<HTMLCanvasElement | null> {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    return canvas ? paintThumbnailWhenNear(canvas, pattern) : undefined;
  }, [pattern]);
  return canvasRef;
}
