import { describe, expect, it } from "vitest";
import {
  NATURE_PATTERNS,
  describePatternCost,
  findPattern,
  formatSliderValue,
} from "@/features/nature-patterns/services/patternCatalog";

describe("NATURE_PATTERNS", () => {
  it("should hold thirteen patterns with unique ids when the catalog loads", () => {
    expect(NATURE_PATTERNS).toHaveLength(13);
    expect(new Set(NATURE_PATTERNS.map((p) => p.id)).size).toBe(13);
  });

  it("should start every slider inside its range when a pattern is defined", () => {
    for (const p of NATURE_PATTERNS) {
      for (const s of [p.a, p.b]) {
        expect(s.initial, `${p.id} ${s.label}`).toBeGreaterThanOrEqual(s.min);
        expect(s.initial, `${p.id} ${s.label}`).toBeLessThanOrEqual(s.max);
      }
    }
  });

  it("should define col(vec2 p) in every GPU pattern when it runs on the graphics chip", () => {
    const gpu = NATURE_PATTERNS.filter((p) => p.kind === "gpu");
    expect(gpu).toHaveLength(10);
    for (const p of gpu) expect(p.glsl, p.id).toMatch(/vec3 col\(vec2 p\)/);
  });
});

describe("formatSliderValue", () => {
  it("should show whole numbers when the slider steps by 1 or more", () => {
    expect(formatSliderValue(6, findPattern("fractal-clouds").b)).toBe("6");
  });

  it("should show three decimals when the range is small", () => {
    expect(formatSliderValue(0.062, findPattern("reaction-diffusion").b)).toBe("0.062");
  });
});

describe("describePatternCost", () => {
  it("should report the measured time when a CPU pattern was just made", () => {
    expect(describePatternCost(findPattern("phyllotaxis"), 0.4)).toContain("under 1");
  });

  it("should mention the step cost when the pattern is a simulation", () => {
    expect(describePatternCost(findPattern("reaction-diffusion"), null)).toContain("per step");
  });
});
