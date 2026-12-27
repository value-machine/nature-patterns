import { describe, expect, it } from "vitest";
import {
  countDescendants,
  growAggregate,
  type AggregationOptions,
} from "@/features/nature-patterns/diffusion-aggregation/api/aggregateGrowth";
import { createSeededRandom } from "@/features/nature-patterns/services/seededRandom";

const grow = (options: Partial<AggregationOptions>) =>
  growAggregate({
    width: 300,
    height: 240,
    from: "edge",
    count: 600,
    radius: 2,
    stickiness: 1,
    random: createSeededRandom(7),
    ...options,
  });

describe("growAggregate", () => {
  it.each(["edge", "centre"] as const)(
    "should rest every particle exactly against the one it stuck to when growing from the %s",
    (from) => {
      const { particles, radius } = grow({ from });
      expect(particles.length).toBeGreaterThan(200);
      particles.forEach(([x, y, parent], i) => {
        if (parent < 0) return;
        expect(parent, "a parent arrives before its child").toBeLessThan(i);
        const [px, py] = particles[parent];
        expect(Math.hypot(x - px, y - py)).toBeCloseTo(2 * radius, 6);
      });
    }
  );

  it.each([1, 0.15])(
    "should never let two particles overlap when the stickiness is %s",
    (stickiness) => {
      const { particles, radius } = grow({ stickiness, count: 400 });
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const d = Math.hypot(
            particles[i][0] - particles[j][0],
            particles[i][1] - particles[j][1]
          );
          expect(d).toBeGreaterThan(2 * radius * 0.9999);
        }
      }
    }
  );

  it("should start on the bottom edge and stay inside the area when growing from the edge", () => {
    const { particles, radius } = grow({});
    const roots = particles.filter((p) => p[2] < 0);
    expect(roots.length).toBeGreaterThan(3);
    for (const [, y] of roots) expect(y).toBeCloseTo(240 - radius, 6);
    for (const [x, y] of particles) {
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThanOrEqual(300);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(240 - radius);
    }
  });

  it("should grow one connected cluster around the middle when growing from the centre", () => {
    const { particles } = grow({ from: "centre" });
    expect(particles[0]).toEqual([150, 120, -1]);
    expect(particles.filter((p) => p[2] < 0)).toHaveLength(1);
    for (const [x, y] of particles) expect(Math.hypot(x - 150, y - 120)).toBeLessThan(120);
  });

  it("should pack the cluster denser when walkers rarely stick", () => {
    // The same number of particles reaches less far when they slip deeper in before sticking.
    const reach = (stickiness: number): number =>
      Math.max(
        ...grow({ from: "centre", count: 500, stickiness }).particles.map(([x, y]) =>
          Math.hypot(x - 150, y - 120)
        )
      );
    expect(reach(0.05)).toBeLessThan(reach(1));
  });

  it("should stop at the first of count, far side or step budget when growth is limited", () => {
    expect(grow({ count: 120 }).particles).toHaveLength(120);
    const full = grow({ count: 100000 }).particles;
    expect(full.length).toBeLessThan(100000);
    expect(Math.min(...full.map((p) => p[1]))).toBeLessThan(240 * 0.1);
    expect(grow({ count: 100000, maxSteps: 2000 }).particles.length).toBeLessThan(600);
  });

  it("should grow the same cluster again when the random seed is the same", () => {
    expect(grow({ stickiness: 0.4 })).toEqual(grow({ stickiness: 0.4 }));
  });
});

describe("countDescendants", () => {
  it("should count a particle and everything that hangs on it when given a small tree", () => {
    // 0 ← 1 ← 2, and 1 ← 3; 4 is a second root.
    expect(
      countDescendants([
        [0, 0, -1],
        [0, 1, 0],
        [0, 2, 1],
        [1, 1, 1],
        [5, 0, -1],
      ])
    ).toEqual([4, 3, 1, 1, 1]);
  });
});
