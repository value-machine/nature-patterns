import type {
  CpuPattern,
  GpuPattern,
  PatternValues,
} from "@/features/nature-patterns/types/naturePattern.types";
import type { Webgl2PatternRenderer } from "@/features/nature-patterns/services/webgl2PatternRenderer";

/**
 * Makes and paints a CPU pattern into `canvas`; returns how long `make` took (ms), which is the
 * pattern's real cost. Returns null when the canvas has no 2D context (e.g. in tests).
 */
export function paintCpuPattern(
  canvas: HTMLCanvasElement,
  pattern: CpuPattern,
  values: PatternValues
): number | null {
  const ctx = canvas.getContext("2d");
  if (!ctx || !canvas.width || !canvas.height) return null;
  const start = performance.now();
  const data = pattern.make(canvas.width, canvas.height, values);
  const ms = performance.now() - start;
  pattern.draw(ctx, data);
  return ms;
}

/** Runs a simulation's warm-up steps once, so its first picture already shows a pattern. */
export function warmUpSimulation(
  renderer: Webgl2PatternRenderer,
  pattern: GpuPattern,
  values: PatternValues
): void {
  if (pattern.simulation && renderer.simulationAge(pattern) === 0) {
    renderer.stepSimulation(pattern, pattern.simulation.warmupSteps, values);
  }
}
