import { describe, expect, it } from "vitest";
import {
  leafOutline,
  leafRadius,
  leafVeins,
  randomLeafShape,
  scatterLeaves,
  type LeafShape,
} from "@/features/nature-patterns/fourier-leaf/api/leafOutline";
import { createSeededRandom } from "@/features/nature-patterns/services/seededRandom";

/** A plain oval with only the lobe wave switched on. */
const lobedOval = (lobes: number, lobeDepth: number): LeafShape => ({
  lobes,
  lobeDepth,
  lobeSharpness: 0,
  widthRatio: 1,
  tip: 0,
  heart: 0,
  egg: 0,
  lean: 0,
  teeth: 0,
  toothDepth: 0,
  bend: 0,
});

/** Number of angles where the radius is larger than at both neighbours, once round. */
function countLocalMaxima(shape: LeafShape, samples = 3600): number {
  const r = Array.from({ length: samples }, (_, i) =>
    leafRadius(shape, (i / samples) * 2 * Math.PI - Math.PI)
  );
  return r.filter((v, i) => v > r[(i + samples - 1) % samples] && v >= r[(i + 1) % samples]).length;
}

describe("leafRadius", () => {
  it.each([1, 3, 5, 7, 9])("should have %i local maxima when only the lobe wave is on", (lobes) => {
    expect(countLocalMaxima(lobedOval(lobes, 0.35))).toBe(lobes);
    expect(countLocalMaxima({ ...lobedOval(lobes, 0.6), lobeSharpness: 1 })).toBe(lobes);
  });

  it("should stay above zero when lobes are deepest and the leaf is any seeded leaf", () => {
    const random = createSeededRandom(5);
    for (let leaf = 0; leaf < 200; leaf++) {
      const shape = randomLeafShape(1 + 2 * (leaf % 5), 0.6, random);
      for (let i = 0; i < 720; i++) {
        expect(leafRadius(shape, (i / 720) * 2 * Math.PI - Math.PI)).toBeGreaterThan(0.1);
      }
    }
  });

  it("should close the curve when the angle goes once round", () => {
    const shape = randomLeafShape(5, 0.4, createSeededRandom(9));
    expect(leafRadius(shape, -Math.PI)).toBeCloseTo(leafRadius(shape, Math.PI), 10);
  });

  it("should put a lobe at the tip and a notch at the stalk when the lobe count is odd", () => {
    const shape = lobedOval(5, 0.4);
    expect(leafRadius(shape, 0)).toBeCloseTo(1.4);
    expect(leafRadius(shape, Math.PI)).toBeCloseTo(0.6);
  });
});

describe("leafOutline", () => {
  it("should fit inside the unit circle and touch it when a shape is drawn", () => {
    const outline = leafOutline(randomLeafShape(7, 0.5, createSeededRandom(3)), 360);
    expect(outline).toHaveLength(720);
    let farthest = 0;
    for (let i = 0; i < outline.length; i += 2) {
      farthest = Math.max(farthest, Math.hypot(outline[i], outline[i + 1]));
    }
    expect(farthest).toBeCloseTo(1, 6);
  });
});

describe("scatterLeaves", () => {
  it("should place the same leaves again when the seed is the same", () => {
    const make = () =>
      scatterLeaves({
        width: 400,
        height: 300,
        lobes: 5,
        lobeDepth: 0.35,
        random: createSeededRandom(4),
      });
    expect(make()).toEqual(make());
    expect(make()).toHaveLength(30);
  });

  it("should keep every leaf centre on the canvas when leaves are scattered", () => {
    const leaves = scatterLeaves({
      width: 400,
      height: 300,
      lobes: 3,
      lobeDepth: 0.2,
      random: createSeededRandom(4),
    });
    for (const leaf of leaves) {
      expect(leaf.x).toBeGreaterThanOrEqual(0);
      expect(leaf.x).toBeLessThanOrEqual(400);
      expect(leaf.y).toBeGreaterThanOrEqual(0);
      expect(leaf.y).toBeLessThanOrEqual(300);
    }
  });
});

describe("leafVeins", () => {
  it("should keep every side vein inside the outline when lobes are deep", () => {
    const random = createSeededRandom(8);
    for (let leaf = 0; leaf < 60; leaf++) {
      const shape = { ...randomLeafShape(5 + 2 * (leaf % 3), 0.6, random), bend: 0 };
      const outline = leafOutline(shape, 720);
      const { veins } = leafVeins(shape, 720);
      for (let v = 0; v < veins.length; v += 4) {
        for (let step = 1; step <= 20; step++) {
          const x = veins[v] + ((veins[v + 2] - veins[v]) * step) / 20;
          const y = veins[v + 1] + ((veins[v + 3] - veins[v + 1]) * step) / 20;
          expect(isInside(outline, x, y)).toBe(true);
        }
      }
    }
  });
});

/** Even-odd test: whether a point lies inside a closed polygon given as x, y, x, y, … */
function isInside(polygon: number[], x: number, y: number): boolean {
  let inside = false;
  for (let i = 0, j = polygon.length - 2; i < polygon.length; j = i, i += 2) {
    const [xi, yi, xj, yj] = [polygon[i], polygon[i + 1], polygon[j], polygon[j + 1]];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
