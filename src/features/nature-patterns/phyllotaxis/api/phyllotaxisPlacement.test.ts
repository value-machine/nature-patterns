import { describe, expect, it } from "vitest";
import { placeLeaves } from "@/features/nature-patterns/phyllotaxis/api/phyllotaxisPlacement";

describe("placeLeaves", () => {
  it("should place each leaf at radius √i and angle i · turn when given a count", () => {
    const leaves = placeLeaves(100, 137.5, 50);
    expect(leaves).toHaveLength(100);
    const [radius, angle, age] = leaves[leaves.length - 1]; // leaf i = 1, drawn last
    expect(radius).toBeCloseTo(Math.sqrt(1 / 100) * 50);
    expect(angle).toBeCloseTo((137.5 * Math.PI) / 180);
    expect(age).toBeCloseTo(0.01);
    expect(leaves[0][0]).toBeCloseTo(50);
  });
});
