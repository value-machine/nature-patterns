import { describe, expect, it } from "vitest";
import {
  MAX_LOOP_POINTS,
  growFoldedLoop,
  growLoopOnce,
  type LoopPoints,
} from "@/features/nature-patterns/differential-growth/api/differentialGrowth";
import { createSeededRandom } from "@/features/nature-patterns/services/seededRandom";

const never = (): number => 0.99;
const room = { width: 1000, height: 1000 };

type Edge = [from: number, to: number];

/** Whether two edges of the loop cross (touching ends do not count). */
function crosses(p: LoopPoints, [a, b]: Edge, [c, d]: Edge): boolean {
  const side = ([i, j]: Edge, k: number): number =>
    (p[j * 2] - p[i * 2]) * (p[k * 2 + 1] - p[i * 2 + 1]) -
    (p[j * 2 + 1] - p[i * 2 + 1]) * (p[k * 2] - p[i * 2]);
  return side([a, b], c) * side([a, b], d) < 0 && side([c, d], a) * side([c, d], b) < 0;
}

describe("growLoopOnce", () => {
  it("should move each point 0.45 of the way to the middle of its neighbours when nothing is near", () => {
    const loop = new Float32Array([100, 100, 300, 100, 300, 300, 100, 300]);
    const next = growLoopOnce(loop, { ...room, radius: 1, maxPoints: 4, random: never });
    expect(next).toHaveLength(8);
    expect(next[0]).toBeCloseTo(100 + 0.45 * 100, 4);
    expect(next[1]).toBeCloseTo(100 + 0.45 * 100, 4);
  });

  it("should leave the given loop unchanged when it returns the next one", () => {
    const loop = new Float32Array([100, 100, 300, 100, 300, 300, 100, 300]);
    const before = Array.from(loop);
    growLoopOnce(loop, { ...room, radius: 50, maxPoints: 40, random: never });
    expect(Array.from(loop)).toEqual(before);
  });

  it("should push two points apart when they are closer than the radius", () => {
    // A thin diamond: points 1 and 3 face each other 10 apart and are not neighbours.
    const loop = new Float32Array([0, 500, 500, 495, 1000, 500, 500, 505]);
    const options = { ...room, maxPoints: 4, random: never };
    const gap = (p: LoopPoints): number => p[7] - p[3];
    const alone = growLoopOnce(loop, { ...options, radius: 1 });
    const pushed = growLoopOnce(loop, { ...options, radius: 40 });
    expect(gap(pushed)).toBeGreaterThan(gap(alone));
  });

  it("should add a point in the middle of an edge when it is longer than 0.55 of the radius", () => {
    const loop = new Float32Array([100, 100, 300, 100, 300, 300, 100, 300]);
    const next = growLoopOnce(loop, { ...room, radius: 20, maxPoints: 100, random: () => 0.5 });
    expect(next).toHaveLength(16);
    expect(next[2]).toBeCloseTo((next[0] + next[4]) / 2, 3);
    expect(next[3]).toBeCloseTo((next[1] + next[5]) / 2, 3);
  });

  it("should stop adding points when the loop has reached the most it may have", () => {
    const loop = new Float32Array([100, 100, 300, 100, 300, 300, 100, 300]);
    const next = growLoopOnce(loop, { ...room, radius: 20, maxPoints: 6, random: never });
    expect(next).toHaveLength(12);
  });

  it("should keep every point inside the area when a point is pushed toward the edge", () => {
    const loop = new Float32Array([1, 1, 9, 1, 9, 9, 1, 9]);
    const next = growLoopOnce(loop, {
      width: 10,
      height: 10,
      radius: 30,
      maxPoints: 4,
      random: never,
    });
    for (const value of next) {
      expect(value).toBeGreaterThanOrEqual(0);
      expect(value).toBeLessThanOrEqual(10);
    }
  });
});

describe("growFoldedLoop", () => {
  const grow = (growth: number, radius = 20) =>
    growFoldedLoop({ width: 600, height: 600, radius, growth, random: createSeededRandom(7) });

  it("should grow to more points when the growth is higher", () => {
    expect(grow(1).points.length).toBeGreaterThan(grow(0.3).points.length);
    expect(grow(1).radius).toBe(20);
  });

  it("should never have more points than the cap when the folds are narrow", () => {
    expect(grow(1, 6).points.length / 2).toBe(MAX_LOOP_POINTS);
  });

  it("should give the same loop when it is grown again with the same seed", () => {
    expect(grow(0.6)).toEqual(grow(0.6));
  });

  it("should fold without crossing itself when it has grown fully", () => {
    const { points } = grow(1);
    const n = points.length / 2;
    let crossings = 0;
    for (let i = 0; i < n; i++) {
      for (let j = i + 2; j < n; j++) {
        if (i === 0 && j === n - 1) continue;
        if (crosses(points, [i, (i + 1) % n], [j, (j + 1) % n])) crossings++;
      }
    }
    expect(crossings).toBe(0);
  });

  it("should stay clear of the edges when it has grown fully", () => {
    for (const radius of [21, 30, 48]) {
      const { points } = grow(1, radius);
      for (const value of points) {
        expect(value, `radius ${radius}`).toBeGreaterThan(radius * 0.5);
        expect(value, `radius ${radius}`).toBeLessThan(600 - radius * 0.5);
      }
    }
  });
});
