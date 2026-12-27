import { describe, expect, it } from "vitest";
import {
  NATURE_PATTERNS,
  SELECTABLE_PATTERNS,
  describePatternCost,
  findPattern,
  findPatternGroup,
  listPatternModes,
  formatSliderValue,
  isMovingPattern,
} from "@/features/nature-patterns/services/patternCatalog";
import {
  PATTERN_SUBJECT_FILTERS,
  matchesSubjectFilter,
} from "@/features/nature-patterns/services/patternSubjects";

describe("NATURE_PATTERNS", () => {
  it("should give every pattern and mode its own id when the catalog loads", () => {
    const ids = SELECTABLE_PATTERNS.map((p) => p.id);
    expect(ids.length).toBeGreaterThan(0);
    expect(new Set(ids).size).toBe(ids.length);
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
    const gpu = SELECTABLE_PATTERNS.filter((p) => p.kind === "gpu");
    expect(gpu.length).toBeGreaterThan(0);
    for (const p of gpu) expect(p.glsl, p.id).toMatch(/vec3 col\(vec2 p\)/);
  });
});

describe("pattern subjects", () => {
  it("should give a mode the subject of its thumbnail when the catalog loads", () => {
    for (const group of NATURE_PATTERNS)
      for (const mode of listPatternModes(group)) expect(mode.subject, mode.id).toBe(group.subject);
  });

  it("should leave no filter button without a picture when the catalog loads", () => {
    for (const { value } of PATTERN_SUBJECT_FILTERS)
      expect(
        NATURE_PATTERNS.some((p) => matchesSubjectFilter(p, value)),
        value
      ).toBe(true);
  });
});

describe("snowflake-growth", () => {
  const snowflake = findPattern("snowflake-growth");

  it("should be a simulation that starts from an empty state when the catalog loads", () => {
    if (snowflake.kind !== "gpu" || !snowflake.simulation) throw new Error("not a simulation");
    const { simulation } = snowflake;
    const seed = simulation.initialState();
    expect(seed).toHaveLength(simulation.size * simulation.size * 4);
    expect(seed.every((value) => value === 0)).toBe(true);
  });

  it("should not read the clock when it changes by simulation steps only", () => {
    if (snowflake.kind !== "gpu") throw new Error("not a GPU pattern");
    expect(snowflake.glsl).not.toMatch(/\bT\b/);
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

  it("should offer frost first and lichen as its mode when the aggregation thumbnail is picked", () => {
    const frost = findPattern("diffusion-aggregation");
    expect(listPatternModes(frost).map((m) => m.modeLabel)).toEqual(["Frost", "Lichen"]);
    expect(findPatternGroup("lichen-aggregation").id).toBe("diffusion-aggregation");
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

describe("isMovingPattern", () => {
  it("should be true when a processor pattern has motion and false when it is made once", () => {
    expect(isMovingPattern(findPattern("boids"))).toBe(true);
    expect(isMovingPattern(findPattern("phyllotaxis"))).toBe(false);
  });
});

describe("describePatternCost", () => {
  it("should give the time of a step when a moving processor pattern is playing", () => {
    const cost = describePatternCost(findPattern("boids"), { makeMs: 120, stepMs: 2.34 });
    expect(cost).toContain("Every frame");
    expect(cost).toContain("2.3 thousandths of a second per step");
  });

  it("should ask to press Play when a moving processor pattern was not timed yet", () => {
    const cost = describePatternCost(findPattern("boids"), { makeMs: 120, stepMs: null });
    expect(cost).toContain("Press Play");
  });

  it("should report the measured time when a CPU pattern was just made", () => {
    expect(
      describePatternCost(findPattern("phyllotaxis"), { makeMs: 0.4, stepMs: null })
    ).toContain("under 1");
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

  it("should say the figure is scaled from an earlier version when a measured pattern was reworked", () => {
    for (const id of ["ridged-mountains", "rain-rings"]) {
      const pattern = findPattern(id);
      const cost = describePatternCost(pattern, null);
      expect(cost, id).toContain("estimate");
      expect(cost, id).toContain("earlier version");
      if (pattern.kind === "gpu") expect(cost, id).toContain(pattern.gpuMs.toFixed(1));
    }
  });

  it("should keep the waves' yardstick at the ridges' measured figure when the ridges are reworked", () => {
    expect(describePatternCost(findPattern("wind-waves"), null)).toContain("0.31, 0.30 and 0.30");
  });

  it("should say the figure is an estimate and how it was made when the meadow pattern is shown", () => {
    const cost = describePatternCost(findPattern("wind-sway"), null);
    expect(cost).toContain("That is an estimate");
    expect(cost).toContain("software renderer");
    expect(cost).toContain("Not measured on a real graphics chip");
  });

  it("should use the standard measured sentence when a pattern was timed on the graphics chip", () => {
    expect(describePatternCost(findPattern("caustics"), null)).not.toContain("estimate");
  });

  it("should mention the step cost when the pattern is a simulation", () => {
    expect(describePatternCost(findPattern("reaction-diffusion"), null)).toContain("per step");
  });

  it("should give the snowflake's step and display cost as estimates when it was timed in a software renderer only", () => {
    const snowflake = findPattern("snowflake-growth");
    const cost = describePatternCost(snowflake, null);
    expect(cost).toContain("per step");
    expect(cost).toContain("estimate");
    expect(cost).toContain("software renderer");
    if (snowflake.kind !== "gpu" || !snowflake.simulation) throw new Error("not a simulation");
    expect(cost).toContain(snowflake.simulation.stepMs.toFixed(2));
    expect(cost).toContain(snowflake.gpuMs.toFixed(2));
  });
});
