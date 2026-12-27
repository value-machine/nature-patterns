import type {
  CpuPattern,
  GpuPattern,
  PatternValues,
} from "@/features/nature-patterns/types/naturePattern.types";
import type { Webgl2PatternRenderer } from "@/features/nature-patterns/services/webgl2PatternRenderer";

/** A CPU pattern made for one canvas, ready to be drawn. */
export interface CpuPicture {
  pattern: CpuPattern;
  /** The slider values its pieces follow. */
  values: PatternValues;
  data: unknown;
  /** How long `make` took (ms). */
  makeMs: number;
}

/**
 * Makes a CPU pattern for `canvas` and paints it. Returns null when the canvas has no 2D context
 * (e.g. in tests).
 */
export function paintCpuPattern(
  canvas: HTMLCanvasElement,
  pattern: CpuPattern,
  values: PatternValues
): CpuPicture | null {
  const ctx = canvas.getContext("2d");
  if (!ctx || !canvas.width || !canvas.height) return null;
  const start = performance.now();
  const data = pattern.make(canvas.width, canvas.height, values);
  const makeMs = performance.now() - start;
  pattern.draw(ctx, data);
  return { pattern, values, data, makeMs };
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
