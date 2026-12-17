import { useState } from "react";
import { getSharedPatternRenderer } from "@/features/nature-patterns/services/webgl2PatternRenderer";

/** Whether the shared WebGL2 renderer could start in this browser (checked once). */
export function useWebgl2Support(): boolean {
  const [supported] = useState(() => getSharedPatternRenderer() !== null);
  return supported;
}
