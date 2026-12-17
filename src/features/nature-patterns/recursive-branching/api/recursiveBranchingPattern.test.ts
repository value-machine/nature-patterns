import { describe, expect, it } from "vitest";
import { growBranches } from "@/features/nature-patterns/recursive-branching/api/recursiveBranchingPattern";
import { createSeededRandom } from "@/features/nature-patterns/services/seededRandom";

describe("growBranches", () => {
  it("should make each fork level thinner by √2 when it grows", () => {
    const segments = growBranches({
      width: 400,
      height: 400,
      forkDegrees: 25,
      shrink: 0.78,
      random: createSeededRandom(21),
    });
    const trunk = segments.find((s) => s[5] === 0);
    const child = segments.find((s) => s[5] === 1);
    expect(trunk).toBeDefined();
    expect(child).toBeDefined();
    expect(child![4]).toBeCloseTo(trunk![4] / Math.SQRT2);
    expect(Math.max(...segments.map((s) => s[5]))).toBeLessThanOrEqual(11);
  });
});
