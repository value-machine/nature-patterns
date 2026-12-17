import { describe, expect, it } from "vitest";
import {
  BUSH_GRAMMAR,
  TREE_GRAMMAR,
  growPlant,
  interpret,
  rewrite,
  type PlantGrammar,
} from "@/features/nature-patterns/recursive-branching/api/lsystemGrowth";
import { createSeededRandom } from "@/features/nature-patterns/services/seededRandom";

const plain: PlantGrammar = {
  axiom: "A",
  rules: { A: "F[+A]A" },
  trunkRadius: 0.1,
  stepTaper: 0.9,
  branchTaper: 0.5,
  branchShrink: 0.8,
  droop: 0,
  leafSize: 0.5,
};

describe("rewrite", () => {
  it("should replace every symbol by its rule when a generation runs", () => {
    expect(rewrite(plain, 2, Math.random)).toBe("F[+F[+A]A]F[+A]A");
  });

  it("should stop growing when the text would get too long", () => {
    const text = rewrite({ ...plain, rules: { A: "AAAA" } }, 20, Math.random);
    expect(text.length).toBeLessThanOrEqual(200_000);
    expect(text.length).toBeGreaterThan(10_000);
  });
});

describe("interpret", () => {
  it("should taper each step and start side branches thinner and shorter when it walks", () => {
    const { stems } = interpret({
      text: "FF[F]",
      grammar: plain,
      turnDegrees: 30,
      random: () => 0.5,
    });
    const [first, second, branch] = stems;
    expect(first.radiusTo).toBeCloseTo(first.radiusFrom * 0.9);
    expect(second.radiusFrom).toBeCloseTo(first.radiusTo);
    expect(branch.radiusFrom).toBeCloseTo(second.radiusTo * 0.5);
    expect(branch.depth).toBe(1);
    const length = Math.hypot(...branch.to.map((v, i) => v - branch.from[i]));
    expect(length).toBeCloseTo(0.8);
    expect(second.to[1]).toBeCloseTo(2);
  });

  it("should record a leaf mount with unit, square heading and up when it meets L", () => {
    const { leaves } = interpret({
      text: "F&+/L",
      grammar: plain,
      turnDegrees: 40,
      random: () => 0.3,
    });
    expect(leaves).toHaveLength(1);
    const { position, heading, up, size } = leaves[0];
    expect(position).toEqual([0, 1, 0]);
    expect(Math.hypot(...heading)).toBeCloseTo(1);
    expect(Math.hypot(...up)).toBeCloseTo(1);
    expect(heading[0] * up[0] + heading[1] * up[1] + heading[2] * up[2]).toBeCloseTo(0);
    expect(size).toBeCloseTo(0.5);
  });

  it("should return to the saved place when a branch ends", () => {
    const { stems } = interpret({
      text: "F[+F]F",
      grammar: plain,
      turnDegrees: 30,
      random: () => 0.5,
    });
    expect(stems[2].from).toEqual(stems[0].to);
  });
});

describe("growPlant", () => {
  it.each([
    ["bush", BUSH_GRAMMAR],
    ["tree", TREE_GRAMMAR],
  ] as const)("should fit the %s in the box with leaves when it grows", (_name, grammar) => {
    const plant = growPlant({
      grammar,
      width: 400,
      height: 300,
      turnDegrees: 25,
      generations: 5,
      random: createSeededRandom(7),
    });
    expect(plant.stems.length).toBeGreaterThan(20);
    expect(plant.leaves.length).toBeGreaterThan(10);
    for (const s of plant.stems) {
      expect(Math.abs(s.to[0])).toBeLessThanOrEqual(200.001);
      expect(s.to[1]).toBeLessThanOrEqual(300.001);
    }
  });
});
