import { useEffect, useRef, useState } from "react";
import type {
  CpuPatternTimes,
  GpuPattern,
  NaturePattern,
  PatternValues,
} from "@/features/nature-patterns/types/naturePattern.types";
import { getSharedPatternRenderer } from "@/features/nature-patterns/services/webgl2PatternRenderer";
import { describePatternCost } from "@/features/nature-patterns/services/patternCatalog";
import { fitCanvasToDisplay } from "@/features/nature-patterns/services/canvasSize";
import { createCpuPatternPlayer } from "@/features/nature-patterns/cpu-player/api/cpuPatternPlayer";
import { warmUpSimulation } from "@/features/nature-patterns/services/patternPainting";
import { useVisibleFrames } from "@/features/nature-patterns/hooks/useVisibleFrames";

/** The stage is large, so fewer pixels per CSS pixel than thumbnails keeps it cheap. */
const STAGE_MAX_PIXEL_RATIO = 1.25;

export interface PatternStageOptions {
  pattern: NaturePattern;
  values: PatternValues;
  paused: boolean;
}

export interface PatternStage {
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  /** The "What it costs" line; for CPU patterns it includes the time `make` just took here. */
  cost: string;
}

/**
 * Draws the chosen pattern on the big canvas, in one loop that runs only while the canvas is on
 * screen. GPU patterns are drawn while playing or after a change. CPU patterns are made when they
 * are chosen (still ones again when a slider or the canvas size changes); moving ones take a step
 * every frame while playing.
 */
export function usePatternStage({ pattern, values, paused }: PatternStageOptions): PatternStage {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [player] = useState(createCpuPatternPlayer);
  const [cpuTimes, setCpuTimes] = useState<CpuPatternTimes>({ makeMs: null, stepMs: null });
  const pausedNow = useRef(paused);
  const dirty = useRef(true);
  const clock = useRef({ start: performance.now(), held: 0, offset: 0, paused });

  useEffect(() => {
    pausedNow.current = paused;
    const c = clock.current;
    if (paused === c.paused) return;
    const now = (performance.now() - c.start) / 1000;
    if (paused) c.held = now - c.offset;
    else c.offset = now - c.held;
    c.paused = paused;
  }, [paused]);

  useEffect(() => {
    dirty.current = true;
  }, [pattern, values]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || pattern.kind !== "cpu") return;
    const show = (): void => {
      fitCanvasToDisplay(canvas, STAGE_MAX_PIXEL_RATIO);
      setCpuTimes(player.show({ canvas, pattern, values }, pausedNow.current));
    };
    // A ResizeObserver reports once when it starts, which does the first paint.
    const observer = typeof ResizeObserver === "function" ? new ResizeObserver(show) : null;
    if (!observer) show();
    observer?.observe(canvas);
    return () => observer?.disconnect();
  }, [pattern, values, player]);

  const drawGpuFrame = (canvas: HTMLCanvasElement, p: GpuPattern): void => {
    const renderer = getSharedPatternRenderer();
    if (!renderer) return;
    const still = paused || !p.animated;
    const resized = fitCanvasToDisplay(canvas, STAGE_MAX_PIXEL_RATIO);
    if (!dirty.current && !resized && still) return;
    warmUpSimulation(renderer, p, values);
    if (p.simulation && !still) renderer.stepSimulation(p, p.simulation.stepsPerFrame, values);
    const c = clock.current;
    const time = still ? c.held : (performance.now() - c.start) / 1000 - c.offset;
    renderer.draw(canvas, p, { span: p.span, a: values.a, b: values.b, time });
    dirty.current = false;
  };

  useVisibleFrames(canvasRef, (now) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (pattern.kind === "gpu") return drawGpuFrame(canvas, pattern);
    const times = paused ? null : player.advance({ canvas, pattern, values }, now);
    if (times) setCpuTimes(times);
  });

  return { canvasRef, cost: describePatternCost(pattern, cpuTimes) };
}
