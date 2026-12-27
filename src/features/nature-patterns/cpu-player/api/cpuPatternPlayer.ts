import type {
  CpuPattern,
  CpuPatternTimes,
  PatternValues,
} from "@/features/nature-patterns/types/naturePattern.types";
import {
  paintCpuPattern,
  type CpuPicture,
} from "@/features/nature-patterns/services/patternPainting";

/** Steps averaged into one cost figure: about a second, so the figure can be read. */
const TIMED_STEPS = 60;

export interface CpuPatternView {
  canvas: HTMLCanvasElement;
  pattern: CpuPattern;
  values: PatternValues;
}

export interface CpuPatternPlayer {
  /**
   * Shows the pattern after it was chosen, a slider moved or the canvas changed size. A still
   * pattern is made again. A moving one goes on where it was: while playing, the next step follows
   * the sliders; while paused it is made again only when a slider moved, so the slider shows.
   */
  show(view: CpuPatternView, paused: boolean): CpuPatternTimes;
  /** Moves a moving pattern on to `now` (ms) and paints it; returns the times when they are new. */
  advance(view: CpuPatternView, now: number): CpuPatternTimes | null;
}

const sameValues = (p: PatternValues, q: PatternValues): boolean => p.a === q.a && p.b === q.b;

/** Keeps the CPU pattern on one canvas: made once, then stepped every frame if it has `motion`. */
export function createCpuPatternPlayer(): CpuPatternPlayer {
  let picture: CpuPicture | null = null;
  let times: CpuPatternTimes = { makeMs: null, stepMs: null };
  let last = 0;
  let spent = 0;
  let steps = 0;

  const canGoOn = ({ pattern, values }: CpuPatternView, paused: boolean): boolean =>
    pattern.motion !== undefined &&
    picture?.pattern === pattern &&
    (!paused || sameValues(picture.values, values));

  return {
    show(view, paused) {
      const ctx = view.canvas.getContext("2d");
      if (picture && ctx && canGoOn(view, paused)) {
        view.pattern.draw(ctx, picture.data);
        return times;
      }
      const stepMs = picture?.pattern === view.pattern ? times.stepMs : null;
      picture = paintCpuPattern(view.canvas, view.pattern, view.values);
      times = { makeMs: picture?.makeMs ?? null, stepMs };
      spent = 0;
      steps = 0;
      return times;
    },
    advance({ canvas, pattern, values }, now) {
      const ctx = canvas.getContext("2d");
      if (!pattern.motion || !ctx || picture?.pattern !== pattern) return null;
      const start = performance.now();
      pattern.motion.step(picture.data, values, Math.max(0, now - last) / 1000);
      spent += performance.now() - start;
      picture.values = values;
      last = now;
      pattern.draw(ctx, picture.data);
      if (++steps < TIMED_STEPS) return null;
      times = { ...times, stepMs: spent / steps };
      spent = 0;
      steps = 0;
      return times;
    },
  };
}
