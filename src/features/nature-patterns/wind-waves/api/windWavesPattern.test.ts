import { describe, expect, it } from "vitest";
import { windWavesPattern } from "@/features/nature-patterns/wind-waves/api/windWavesPattern";

describe("windWavesPattern", () => {
  it("should keep the ridges' measured figure as yardstick when the ridges are reworked", () => {
    expect(windWavesPattern.costNote).toContain("0.31, 0.30 and 0.30");
  });
});
