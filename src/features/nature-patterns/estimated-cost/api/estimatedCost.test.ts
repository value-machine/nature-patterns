import { describe, expect, it } from "vitest";
import {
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
