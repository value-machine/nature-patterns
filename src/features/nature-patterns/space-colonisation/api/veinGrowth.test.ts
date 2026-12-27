import { describe, expect, it } from "vitest";
import {
  growVeins,
  isInsideOutline,
  startVeinGrowth,
  stepVeinGrowth,
  trimVeinStubs,
  veinWidths,
} from "@/features/nature-patterns/space-colonisation/api/veinGrowth";
import { createSeededRandom } from "@/features/nature-patterns/services/seededRandom";

/** `count` seeded growth points in a 100 × 100 square, as x, y, x, y, … */
function scatterPoints(count: number): number[] {
  const random = createSeededRandom(3);
  return Array.from({ length: count * 2 }, () => random() * 100);
}

describe("stepVeinGrowth", () => {
  it("should grow one node a step towards the point when one growth point pulls", () => {
    const next = stepVeinGrowth(startVeinGrowth(0, 0, [10, 0]), 2, 3);
    expect(next.nodes).toEqual([0, 0, 2, 0]);
    expect(next.parents).toEqual([-1, 0]);
    expect(next.nearest).toEqual([1]);
  });

  it("should head for the average direction when two growth points pull one node", () => {
    // One point near, one far: each counts the same, whatever its distance.
    const next = stepVeinGrowth(startVeinGrowth(0, 0, [5, 5, 30, -30]), 2, 3);
    expect(next.nodes[2]).toBeCloseTo(2);
    expect(next.nodes[3]).toBeCloseTo(0);
  });

  it("should remove a growth point when a node comes within the kill distance", () => {
    const next = stepVeinGrowth(startVeinGrowth(0, 0, [4, 0, 50, 0]), 2, 3);
    expect(next.points).toEqual([50, 0]);
  });

  it("should leave its input unchanged when it returns the next state", () => {
    const start = startVeinGrowth(0, 0, [10, 0]);
    stepVeinGrowth(start, 2, 3);
    expect(start.nodes).toEqual([0, 0]);
    expect(start.points).toEqual([10, 0]);
  });

  it("should head for its nearest point when a node would grow the same way twice", () => {
    // The first child, at (2, 0), is no nearer to either point than the stalk, so both keep
    // pulling on the stalk in the same average direction.
    let growth = startVeinGrowth(0, 0, [0.5, 6, 0.5, -6.5]);
    growth = stepVeinGrowth(growth, 2, 2);
    growth = stepVeinGrowth(growth, 2, 2);
    expect(growth.parents).toEqual([-1, 0, 0]);
    expect(growth.nodes[4]).toBeCloseTo((2 * 0.5) / Math.hypot(0.5, 6));
    expect(growth.nodes[5]).toBeCloseTo((2 * 6) / Math.hypot(0.5, 6));
  });

  it("should head for the nearest point when the pulls on a node cancel", () => {
    // Two points straight left and right of the second node: their pulls cancel along the vein.
    let growth = startVeinGrowth(0, 0, [2, 9, 2, -9.5]);
    growth = stepVeinGrowth(growth, 2, 2);
    growth = stepVeinGrowth(growth, 2, 2);
    growth = stepVeinGrowth(growth, 2, 2);
    const last = growth.parents.length - 1;
    expect(Math.abs(growth.nodes[2 * last + 1])).toBeGreaterThan(1);
  });
});

describe("growVeins", () => {
  const points = scatterPoints(300);
  const step = 1.5;
  const kill = 3;
  const net = growVeins({ rootX: 50, rootY: 0, points, step, kill });

  it("should leave no growth point farther than the kill distance and two steps from a vein when growth ends", () => {
    for (let i = 0; i < points.length; i += 2) {
      let nearest = Infinity;
      for (let k = 0; k < net.nodes.length; k += 2)
        nearest = Math.min(
          nearest,
          Math.hypot(points[i] - net.nodes[k], points[i + 1] - net.nodes[k + 1])
        );
      expect(nearest).toBeLessThan(kill + 2 * step + 1e-9);
    }
  });

  it("should hang every node on one earlier node at one step's distance when growth ends", () => {
    expect(net.parents[0]).toBe(-1);
    for (let k = 1; k < net.parents.length; k++) {
      const p = net.parents[k];
      expect(p).toBeGreaterThanOrEqual(0);
      expect(p).toBeLessThan(k);
      expect(
        Math.hypot(net.nodes[2 * k] - net.nodes[2 * p], net.nodes[2 * k + 1] - net.nodes[2 * p + 1])
      ).toBeCloseTo(step);
    }
  });

  it("should stop when no growth point is given", () => {
    expect(growVeins({ rootX: 0, rootY: 0, points: [], step, kill }).parents).toEqual([-1]);
  });

  it("should be thickest at the stalk when widths follow the cube rule", () => {
    expect(Math.max(...net.widths)).toBe(net.widths[0]);
    expect(net.widths[0]).toBeGreaterThan(2);
  });
});

describe("trimVeinStubs", () => {
  // A vein 0 ─ 1 ─ … ─ 6 along x, with side twigs of 1, 2 and 3 steps on nodes 1, 2 and 3.
  const nodes = [0, 0, 1, 0, 2, 0, 3, 0, 4, 0, 5, 0, 6, 0, 1, 1, 2, 1, 2, 2, 3, 1, 3, 2, 3, 3];
  const parents = [-1, 0, 1, 2, 3, 4, 5, 1, 2, 8, 3, 10, 11];

  it("should remove side twigs of one and two steps and keep a longer one when it trims", () => {
    const kept = trimVeinStubs(nodes, parents);
    expect(kept.parents).toEqual([-1, 0, 1, 2, 3, 4, 5, 3, 7, 8]);
    expect(kept.nodes).toEqual([0, 0, 1, 0, 2, 0, 3, 0, 4, 0, 5, 0, 6, 0, 3, 1, 3, 2, 3, 3]);
  });

  it("should keep one arm when a vein ends in a fork of two short arms", () => {
    // 0 ─ 1 ─ 2 ─ 3 ┬ 4
    //               └ 5
    const kept = trimVeinStubs([0, 0, 1, 0, 2, 0, 3, 0, 4, 1, 4, -1], [-1, 0, 1, 2, 3, 3]);
    expect(kept.parents).toEqual([-1, 0, 1, 2, 3]);
  });
});

describe("veinWidths", () => {
  it("should give tips 1 and a parent the cube root of its children's cubes when veins join", () => {
    // 0 ─ 1 ┬ 2 ─ 3
    //       └ 4
    const widths = veinWidths([-1, 0, 1, 2, 1]);
    expect(widths[3]).toBe(1);
    expect(widths[4]).toBe(1);
    expect(widths[2]).toBe(1);
    expect(widths[1]).toBeCloseTo(Math.cbrt(2));
    expect(widths[0]).toBeCloseTo(Math.cbrt(2));
  });
});

describe("isInsideOutline", () => {
  it("should tell inside from outside when the outline has a notch", () => {
    // A square with a V cut into its top edge.
    const notched = [0, 0, 10, 0, 10, 10, 5, 4, 0, 10];
    expect(isInsideOutline(notched, 5, 2)).toBe(true);
    expect(isInsideOutline(notched, 5, 8)).toBe(false);
    expect(isInsideOutline(notched, 15, 5)).toBe(false);
  });
});
