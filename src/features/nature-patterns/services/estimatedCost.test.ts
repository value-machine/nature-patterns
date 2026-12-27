import { describe, expect, it } from "vitest";
import {
  describeEstimatedFill,
  estimateChipMs,
} from "@/features/nature-patterns/services/estimatedCost";

describe("estimateChipMs", () => {
  it("should scale by the yardstick and round when a pattern was timed in software only", () => {
    expect(estimateChipMs(200, { softwareMs: 100, chipMs: 1.74 }, 1)).toBe(3.5);
    expect(estimateChipMs(200, { softwareMs: 100, chipMs: 1.74 }, 2)).toBe(3.48);
  });
});

describe("describeEstimatedFill", () => {
  it("should say it is an estimate, how it was made and what was not measured when a cost is worded", () => {
    const note = describeEstimatedFill(3.5, "200 thousandths against 100.", "mode");
    expect(note).toContain("About 3.5 thousandths");
    expect(note).toContain("an estimate: this mode was timed in a software renderer only");
    expect(note).toContain("where it took 200 thousandths against 100. Not measured on a real");
  });
});
