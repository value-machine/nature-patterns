import { describe, expect, it } from "vitest";
import {
  estimateReworkedCost,
  describeEstimatedCost,
  scaleSoftwareTiming,
} from "@/features/nature-patterns/estimated-cost/api/estimatedCost";

describe("scaleSoftwareTiming", () => {
  it("should scale by the reference pattern when both were timed in the software renderer", () => {
    const timing = { softwareMs: 300, referenceSoftwareMs: 200, referenceMs: 0.5 };
    expect(scaleSoftwareTiming(timing, 1)).toBe(0.8);
    expect(scaleSoftwareTiming(timing, 2)).toBe(0.75);
  });
});

describe("describeEstimatedCost", () => {
  it("should say it is an estimate, how it was made and what was not measured when a cost is estimated", () => {
    const cost = describeEstimatedCost(0.8, "it was timed against the reference.");
    expect(cost).toContain("About 0.8 thousandths");
    expect(cost).toContain("estimate: it was timed against the reference.");
    expect(cost).toContain("Not measured on a real graphics chip or a phone.");
  });
});

describe("estimateReworkedCost", () => {
  it("should scale the old figure and say so when a measured pattern was reworked", () => {
    const { gpuMs, costNote } = estimateReworkedCost(0.3, 3);
    expect(gpuMs).toBe(0.9);
    expect(costNote).toContain("About 0.9 thousandths");
    expect(costNote).toContain("That is an estimate: an earlier version of this pattern took 0.30");
  });
});
