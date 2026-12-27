import { describe, expect, it } from "vitest";
import {
  latticeNoise,
  placeSpacedPoints,
  type SpacedPoint,
  type SpacingOptions,
} from "@/features/nature-patterns/poisson-disc/api/poissonDiscPlacement";
import { createSeededRandom } from "@/features/nature-patterns/services/seededRandom";

/** The rule in its plainest form: test every dart against every point. */
function placeByPlainRule({ width, height, gap, vary, random }: SpacingOptions): SpacedPoint[] {
  const points: SpacedPoint[] = [];
  for (let misses = 0; misses < 2500; misses++) {
    const x = random() * width;
    const y = random() * height;
    const room =
      gap * (1 + vary * 2.6 * Math.max(0, latticeNoise(x / gap / 6, y / gap / 6) - 0.35));
    if (points.some((q) => (q[0] - x) ** 2 + (q[1] - y) ** 2 < room * room)) continue;
    points.push([x, y, gap * 0.42]);
    misses = -1;
  }
  return points;
}

describe("placeSpacedPoints", () => {
  it.each([0, 0.5, 1])(
    "should place exactly the points of the plain rule when open places are %s",
    (vary) => {
      const options = { width: 300, height: 200, gap: 14, vary };
      expect(placeSpacedPoints({ ...options, random: createSeededRandom(5) })).toEqual(
        placeByPlainRule({ ...options, random: createSeededRandom(5) })
      );
    }
  );

  it("should keep every pair at least the gap apart when the room does not vary", () => {
    const gap = 20;
    const points = placeSpacedPoints({
      width: 300,
      height: 200,
      gap,
      vary: 0,
      random: createSeededRandom(5),
    });
    expect(points.length).toBeGreaterThan(50);
    for (let i = 0; i < points.length; i++) {
      for (let j = i + 1; j < points.length; j++) {
        const d = Math.hypot(points[i][0] - points[j][0], points[i][1] - points[j][1]);
        expect(d).toBeGreaterThanOrEqual(gap);
      }
    }
  });

  it("should place fewer points when open places are allowed", () => {
    const options = { width: 300, height: 200, gap: 12 };
    const even = placeSpacedPoints({ ...options, vary: 0, random: createSeededRandom(5) });
    const open = placeSpacedPoints({ ...options, vary: 1, random: createSeededRandom(5) });
    expect(open.length).toBeLessThan(even.length);
  });
});
