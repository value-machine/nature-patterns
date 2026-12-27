import { describe, expect, it, vi } from "vitest";
import { createCpuPatternPlayer } from "@/features/nature-patterns/cpu-player/api/cpuPatternPlayer";
import type { CpuPattern } from "@/features/nature-patterns/types/naturePattern.types";
import { differentialGrowthPattern } from "@/features/nature-patterns/differential-growth/api/differentialGrowthPattern";

const canvas = {
  width: 40,
  height: 30,
  getContext: () => ({}),
} as unknown as HTMLCanvasElement;

function countingPattern(moving: boolean) {
  const make = vi.fn(() => ({ steps: 0 }));
  const draw = vi.fn();
  const step = vi.fn((data: unknown) => {
    (data as { steps: number }).steps++;
  });
  const base = { ...differentialGrowthPattern, make, draw } as unknown as CpuPattern;
  const pattern: CpuPattern = moving ? { ...base, motion: { step, entry: "move" } } : base;
  return { pattern, make, draw, step };
}

const values = { a: 1, b: 2 };
const moved = { a: 1, b: 3 };

describe("createCpuPatternPlayer", () => {
  it("should make a still pattern again when it is shown again", () => {
    const { pattern, make } = countingPattern(false);
    const player = createCpuPatternPlayer();
    player.show({ canvas, pattern, values }, false);
    player.show({ canvas, pattern, values }, false);
    expect(make).toHaveBeenCalledTimes(2);
    expect(player.advance({ canvas, pattern, values }, 16)).toBeNull();
  });

  it("should steer a moving pattern instead of making it again when a slider moves while playing", () => {
    const { pattern, make, step } = countingPattern(true);
    const player = createCpuPatternPlayer();
    player.show({ canvas, pattern, values }, false);
    player.advance({ canvas, pattern, values }, 1000);
    player.show({ canvas, pattern, values: moved }, false);
    player.advance({ canvas, pattern, values: moved }, 1020);
    expect(make).toHaveBeenCalledTimes(1);
    expect(step).toHaveBeenLastCalledWith({ steps: 2 }, moved, 0.02);
  });

  it("should make a moving pattern again when a slider moves while paused, but not on a resize", () => {
    const { pattern, make, draw } = countingPattern(true);
    const player = createCpuPatternPlayer();
    player.show({ canvas, pattern, values }, true);
    player.show({ canvas, pattern, values }, true);
    expect(make).toHaveBeenCalledTimes(1);
    expect(draw).toHaveBeenCalledTimes(2);
    player.show({ canvas, pattern, values: moved }, true);
    expect(make).toHaveBeenCalledTimes(2);
  });

  it("should report the average step time when a second of steps has passed", () => {
    const { pattern } = countingPattern(true);
    const player = createCpuPatternPlayer();
    expect(player.show({ canvas, pattern, values }, false).stepMs).toBeNull();
    const reports = Array.from({ length: 60 }, (_, i) =>
      player.advance({ canvas, pattern, values }, i * 16)
    );
    expect(reports.slice(0, 59).every((r) => r === null)).toBe(true);
    expect(reports[59]?.stepMs).toBeGreaterThanOrEqual(0);
  });
});
