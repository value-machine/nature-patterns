import { describe, expect, it } from "vitest";
import {
  NATURE_PATTERNS,
  SELECTABLE_PATTERNS,
  describePatternCost,
  findPattern,
  findPatternGroup,
  listPatternModes,
  formatSliderValue,
} from "@/features/nature-patterns/services/patternCatalog";

describe("NATURE_PATTERNS", () => {
  it("should hold fourteen patterns with unique ids when the catalog loads", () => {
    expect(NATURE_PATTERNS).toHaveLength(14);
    expect(new Set(NATURE_PATTERNS.map((p) => p.id)).size).toBe(14);
  });

  it("should start every slider inside its range when a pattern is defined", () => {
    for (const p of SELECTABLE_PATTERNS) {
      for (const s of [p.a, p.b]) {
        expect(s.initial, `${p.id} ${s.label}`).toBeGreaterThanOrEqual(s.min);
        expect(s.initial, `${p.id} ${s.label}`).toBeLessThanOrEqual(s.max);
      }
    }
  });

  it("should define col(vec2 p) in every GPU pattern when it runs on the graphics chip", () => {
    const gpu = NATURE_PATTERNS.filter((p) => p.kind === "gpu");
    expect(gpu).toHaveLength(11);
    for (const p of gpu) expect(p.glsl, p.id).toMatch(/vec3 col\(vec2 p\)/);
  });
});

describe("pattern modes", () => {
  it("should give every pattern and mode a unique id when modes are added", () => {
    const ids = SELECTABLE_PATTERNS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("should find a mode and its thumbnail pattern when a mode id is chosen", () => {
    expect(findPattern("lsystem-tree").id).toBe("lsystem-tree");
    expect(findPatternGroup("lsystem-tree").id).toBe("recursive-branching");
    expect(listPatternModes(findPattern("recursive-branching")).map((m) => m.modeLabel)).toEqual([
      "Fork",
      "Bush",
      "Tree",
    ]);
  });

  it("should offer the canopy as leaves first, then the two clump modes, when its thumbnail is picked", () => {
    const canopy = findPattern("crown-canopy");
    expect(listPatternModes(canopy).map((m) => m.modeLabel)).toEqual([
      "Leaves",
      "Clumps",
      "Sub-clumps",
    ]);
    expect(findPatternGroup("sub-clump-canopy").id).toBe("crown-canopy");
    for (const mode of listPatternModes(canopy)) {
      expect(mode.kind, mode.id).toBe("gpu");
      if (mode.kind === "gpu") expect(mode.glsl, mode.id).toMatch(/vec3 col\(vec2 p\)/);
    }
  });

  it("should list no modes when a pattern has none", () => {
    expect(listPatternModes(findPattern("fractal-clouds"))).toEqual([]);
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

  it("should say the figure is an estimate when a pattern was not timed on the graphics chip", () => {
    for (const mode of listPatternModes(findPattern("crown-canopy"))) {
      const cost = describePatternCost(mode, null);
      expect(cost, mode.id).toContain("estimate");
      expect(cost, mode.id).toContain("software renderer");
      if (mode.kind === "gpu") expect(cost, mode.id).toContain(mode.gpuMs.toFixed(1));
    }
  });

  it("should say the figure is an estimate and how it was made when the waves pattern is shown", () => {
    const waves = findPattern("wind-waves");
    const cost = describePatternCost(waves, null);
    expect(cost).toContain("estimate");
    expect(cost).toContain("software renderer");
    expect(cost).toContain("Not measured on a real graphics chip");
    if (waves.kind === "gpu") expect(cost).toContain(`About ${waves.gpuMs.toFixed(1)} thousandths`);
  });

  it("should use the standard measured sentence when a pattern was timed on the graphics chip", () => {
    expect(describePatternCost(findPattern("caustics"), null)).not.toContain("estimate");
  });

  it("should mention the step cost when the pattern is a simulation", () => {
    expect(describePatternCost(findPattern("reaction-diffusion"), null)).toContain("per step");
  });
});
