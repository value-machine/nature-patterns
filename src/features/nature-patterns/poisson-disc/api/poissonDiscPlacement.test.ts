import { describe, expect, it } from "vitest";
import { placeSpacedPoints } from "@/features/nature-patterns/poisson-disc/api/poissonDiscPlacement";
import { createSeededRandom } from "@/features/nature-patterns/services/seededRandom";

describe("placeSpacedPoints", () => {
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
