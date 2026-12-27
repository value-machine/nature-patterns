import { describe, expect, it } from "vitest";
import {
  estimateFrameCost,
  scaleToChip,
} from "@/features/nature-patterns/services/estimatedGpuCost";

const reference = { name: "the test pattern", softwareMs: 200, chipMs: 1.5 };

describe("scaleToChip", () => {
  it("should scale by the reference and round when decimals are given", () => {
    expect(scaleToChip(300, reference, 1)).toBe(2.3);
    expect(scaleToChip(300, reference, 2)).toBe(2.25);
  });
});

describe("estimateFrameCost", () => {
  it("should name the figure, both timings and the reference when a cost is estimated", () => {
    const { gpuMs, costNote } = estimateFrameCost({ softwareMs: 400, reference });
    expect(gpuMs).toBe(3);
    expect(costNote).toContain("About 3.0 thousandths");
    expect(costNote).toContain("400 thousandths against 200 for the test pattern");
    expect(costNote).toContain("That is an estimate");
    expect(costNote).not.toContain("  ");
  });

  it("should put the remark before the closing words when one is given", () => {
    const { costNote } = estimateFrameCost({ softwareMs: 400, reference, remark: "It is heavy." });
    expect(costNote).toMatch(/It is heavy\. Not measured on a real graphics chip or a phone\.$/);
  });
});
