import type {
  GpuPattern,
  NaturePattern,
  PatternValues,
} from "@/features/nature-patterns/types/naturePattern.types";
import {
  getSharedPatternRenderer,
  type Webgl2PatternRenderer,
} from "@/features/nature-patterns/services/webgl2PatternRenderer";
import { paintCpuPattern } from "@/features/nature-patterns/services/patternPainting";
import type { TurnJob } from "@/features/nature-patterns/thumbnail-painting/services/turnQueue";

/** Seconds into the animation that thumbnails show. */
const THUMBNAIL_TIME = 5;

/** Simulation steps in the first turn; later turns follow the speed of the device. */
const FIRST_TURN_STEPS = 16;

/** A turn's steps should keep the graphics chip busy for about this long, in milliseconds. */
const TURN_TARGET_MS = 30;

/** Warms up the thumbnail's own copy of the simulation, a few steps per turn. */
function* warmUpInTurns(
  renderer: Webgl2PatternRenderer,
  pattern: GpuPattern,
  values: PatternValues
): Generator<void> {
  if (!pattern.simulation || !renderer.supportsSimulation) return;
  const { warmupSteps } = pattern.simulation;
  let steps = FIRST_TURN_STEPS;
  for (;;) {
    const left = warmupSteps - renderer.simulationAge(pattern, "still");
    if (left <= 0) return;
    const start = performance.now();
    renderer.stepSimulation(pattern, Math.min(steps, left), { ...values, copy: "still" });
    do yield;
    while (renderer.isBusy());
    const took = performance.now() - start;
    if (took < TURN_TARGET_MS) steps *= 2;
    else if (took > TURN_TARGET_MS * 2) steps = Math.max(1, Math.floor(steps / 2));
  }
}

/** The job that paints a still picture of `pattern` at its start values. */
export function createThumbnailJob(canvas: HTMLCanvasElement, pattern: NaturePattern): TurnJob {
  return {
    turns: paintThumbnailInTurns(canvas, pattern),
    slow: pattern.kind === "gpu" && pattern.simulation !== undefined,
  };
}

function* paintThumbnailInTurns(
  canvas: HTMLCanvasElement,
  pattern: NaturePattern
): Generator<"blocked" | void> {
  const values = { a: pattern.a.initial, b: pattern.b.initial };
  if (pattern.kind === "cpu") {
    paintCpuPattern(canvas, pattern, values);
    return;
  }
  const renderer = getSharedPatternRenderer();
  if (!renderer) return;
  while (renderer.isBusy()) yield "blocked";
  yield* warmUpInTurns(renderer, pattern, values);
  renderer.draw(canvas, pattern, {
    span: pattern.span,
    ...values,
    time: THUMBNAIL_TIME,
    copy: "still",
  });
  renderer.handOverStillSimulation(pattern);
}
