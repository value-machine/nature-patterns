import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type {
  NaturePattern,
  PatternValues,
} from "@/features/nature-patterns/types/naturePattern.types";
import { getSharedPatternRenderer } from "@/features/nature-patterns/services/webgl2PatternRenderer";
import { describePatternCost } from "@/features/nature-patterns/services/patternCatalog";
import { fitCanvasToDisplay } from "@/features/nature-patterns/services/canvasSize";
import {
  paintCpuPattern,
  warmUpSimulation,
} from "@/features/nature-patterns/services/patternPainting";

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
 * Draws the chosen pattern on the big canvas. GPU patterns run in an animation loop that only
 * draws while the canvas is on screen, and while playing or after a change. CPU patterns are
 * made again when a slider or the canvas size changes.
 */
export function usePatternStage({ pattern, values, paused }: PatternStageOptions): PatternStage {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [cpuMs, setCpuMs] = useState<number | null>(null);
  const latest = useRef({ pattern, values, paused });
  const dirty = useRef(true);
  const clock = useRef({ start: performance.now(), held: 0, offset: 0, paused });
  useLayoutEffect(() => {
    latest.current = { pattern, values, paused };
  });

  useEffect(() => {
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

  // CPU patterns: make + draw on change and on resize.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || pattern.kind !== "cpu") return;
    const paint = (): void => {
      fitCanvasToDisplay(canvas, STAGE_MAX_PIXEL_RATIO);
      setCpuMs(paintCpuPattern(canvas, pattern, values));
    };
    // A ResizeObserver reports once when it starts, which does the first paint.
    const observer = typeof ResizeObserver === "function" ? new ResizeObserver(paint) : null;
    if (!observer) paint();
    observer?.observe(canvas);
    return () => observer?.disconnect();
  }, [pattern, values]);

  // GPU patterns: one animation loop for the life of the stage.
  useEffect(() => {
    const canvas = canvasRef.current;
    const renderer = getSharedPatternRenderer();
    if (!canvas || !renderer) return;
    let visible = true;
    const io =
      typeof IntersectionObserver === "function"
        ? new IntersectionObserver(([entry]) => (visible = entry.isIntersecting), {
            rootMargin: "60px",
          })
        : null;
    io?.observe(canvas);
    let frame = 0;
    const drawFrame = (): void => {
      const { pattern: p, values: v, paused } = latest.current;
      if (p.kind !== "gpu" || !visible) return;
      const still = paused || !p.animated;
      const resized = fitCanvasToDisplay(canvas, STAGE_MAX_PIXEL_RATIO);
      if (!dirty.current && !resized && still) return;
      warmUpSimulation(renderer, p, v);
      if (p.simulation && !still) renderer.stepSimulation(p, p.simulation.stepsPerFrame, v);
      const c = clock.current;
      const time = still ? c.held : (performance.now() - c.start) / 1000 - c.offset;
      renderer.draw(canvas, p, { span: p.span, a: v.a, b: v.b, time });
      dirty.current = false;
    };
    // Schedule the next frame only after this one worked, so a broken shader stops the loop
    // (its error reaches the error reporter once) instead of failing 60 times a second.
    const tick = (): void => {
      drawFrame();
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      io?.disconnect();
    };
  }, []);

  return { canvasRef, cost: describePatternCost(pattern, pattern.kind === "cpu" ? cpuMs : null) };
}
