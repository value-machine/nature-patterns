import { describe, expect, it } from "vitest";
import { crownCanopyPattern } from "@/features/nature-patterns/crown-canopy/api/crownCanopyPattern";

describe("crownCanopyPattern", () => {
  it("should draw no smooth crown surface when the canopy shows its leaves", () => {
    expect(crownCanopyPattern.glsl).not.toMatch(/layLobedCrown|atan\(/);
    expect(crownCanopyPattern.glsl).toMatch(/layCrownInside\(q,px\);\s*layLeaves/);
  });

  it("should not cost more than the lobed crown did when the leaf mode is drawn", () => {
    expect(crownCanopyPattern.gpuMs).toBeLessThanOrEqual(2);
  });
});
