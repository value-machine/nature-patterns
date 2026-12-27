import { describe, expect, it } from "vitest";
import { drawTreeCrown } from "@/features/nature-patterns/poisson-disc/api/treeCrownPainting";

/** Paints one tree of radius 20 at (0, 0) and returns the outline points it drew. */
function paintedPoints(index: number): [number, number][] {
  const points: [number, number][] = [];
  const add = (x: number, y: number): void => void points.push([x, y]);
  const ctx = { beginPath() {}, closePath() {}, fill() {}, moveTo: add, lineTo: add };
  drawTreeCrown(ctx as unknown as CanvasRenderingContext2D, [0, 0, 20], index);
  return points;
}

describe("drawTreeCrown", () => {
  it("should paint the same tree again when it is redrawn", () => {
    expect(paintedPoints(3)).toEqual(paintedPoints(3));
  });

  it("should give trees different shapes when their numbers differ", () => {
    expect(paintedPoints(3)).not.toEqual(paintedPoints(4));
  });

  it("should stay near its place when a tree is painted", () => {
    for (let index = 0; index < 50; index++) {
      for (const [x, y] of paintedPoints(index)) expect(Math.hypot(x, y)).toBeLessThan(20 * 1.9);
    }
  });
});
