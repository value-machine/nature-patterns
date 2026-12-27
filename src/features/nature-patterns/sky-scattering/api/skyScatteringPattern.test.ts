import { describe, expect, it } from "vitest";
import {
  describePatternCost,
  findPattern,
} from "@/features/nature-patterns/services/patternCatalog";
import { skyScatteringPattern as sky } from "@/features/nature-patterns/sky-scattering/api/skyScatteringPattern";

describe("skyScatteringPattern", () => {
  it("should be in the playground as a still picture when the catalog loads", () => {
    expect(findPattern("sky-scattering")).toBe(sky);
    expect(sky.animated).toBe(false);
    expect(sky.glsl).not.toMatch(/\bT\b/);
  });

  it("should reach from noon to a sun below the horizon when the sun height moves", () => {
    expect(sky.a.max).toBeGreaterThanOrEqual(50);
    expect(sky.a.min).toBeLessThan(0);
  });

  it("should keep every preset inside the sliders when one is picked", () => {
    for (const preset of sky.presets ?? []) {
      expect(preset.a, preset.label).toBeGreaterThanOrEqual(sky.a.min);
      expect(preset.a, preset.label).toBeLessThanOrEqual(sky.a.max);
      expect(preset.b, preset.label).toBeGreaterThanOrEqual(sky.b.min);
      expect(preset.b, preset.label).toBeLessThanOrEqual(sky.b.max);
    }
  });

  it("should say the cost is an estimate and how it was made when the cost is shown", () => {
    const cost = describePatternCost(sky, null);
    expect(cost).toContain(`About ${sky.gpuMs.toFixed(1)} thousandths`);
    expect(cost).toContain("estimate");
    expect(cost).toContain("software renderer");
    expect(cost).toContain("Not measured on a real graphics chip or a phone.");
  });
});
