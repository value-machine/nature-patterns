import { describe, expect, it } from "vitest";
import { growLeafVeins } from "@/features/nature-patterns/space-colonisation/api/leafVenation";
import { createSeededRandom } from "@/features/nature-patterns/services/seededRandom";

function grow(width: number, height: number, sliders = { growthPoints: 1000, killPercent: 1.2 }) {
  return growLeafVeins({ width, height, ...sliders, random: createSeededRandom(7) });
}

describe("growLeafVeins", () => {
  it("should point the tip up and keep leaf and stalk inside when the area is tall", () => {
    const leaf = grow(300, 400);
    expect(leaf.tip[1]).toBeLessThan(leaf.stalk[1]);
    expect(leaf.stalk[3]).toBeGreaterThan(leaf.stalk[1]);
    for (const [i, v] of [...leaf.outline, ...leaf.stalk].entries()) {
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(i % 2 ? 400 : 300);
    }
  });

  it("should point the tip to the right when the area is wide", () => {
    const leaf = grow(400, 300);
    expect(leaf.tip[0]).toBeGreaterThan(leaf.stalk[0]);
    expect(leaf.stalk[2]).toBeLessThan(leaf.stalk[0]);
  });

  it("should give the distance from stalk join to tip when it reports the length", () => {
    const leaf = grow(400, 300);
    expect(leaf.length).toBeCloseTo(
      Math.hypot(leaf.tip[0] - leaf.outline[0], leaf.tip[1] - leaf.outline[1])
    );
    expect(leaf.veins.nodes.slice(0, 2)).toEqual(leaf.outline.slice(0, 2));
  });

  it("should not run away when the points are many and the kill distance is one step", () => {
    const { veins } = grow(824, 889, { growthPoints: 2000, killPercent: 0.6 });
    expect(veins.parents.length).toBeGreaterThan(2000);
    expect(veins.parents.length).toBeLessThan(6000);
  });

  it("should grow more vein when more growth points are asked for", () => {
    expect(
      grow(400, 300, { growthPoints: 2000, killPercent: 1.2 }).veins.parents.length
    ).toBeGreaterThan(
      1.3 * grow(400, 300, { growthPoints: 500, killPercent: 1.2 }).veins.parents.length
    );
  });
});
