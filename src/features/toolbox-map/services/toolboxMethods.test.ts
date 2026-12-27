import { describe, expect, it } from "vitest";
import {
  TOOLBOX_FAMILIES,
  filterToolboxFamilies,
} from "@/features/toolbox-map/services/toolboxMethods";

const count = (families: readonly { methods: readonly unknown[] }[]): number =>
  families.reduce((sum, f) => sum + f.methods.length, 0);

describe("filterToolboxFamilies", () => {
  it("should keep every method when the filter is everything", () => {
    expect(count(filterToolboxFamilies(TOOLBOX_FAMILIES, "all"))).toBe(count(TOOLBOX_FAMILIES));
  });

  it("should keep only live methods and drop empty families when the filter is live", () => {
    const live = filterToolboxFamilies(TOOLBOX_FAMILIES, "live");
    expect(live.every((f) => f.methods.length > 0 && f.methods.every((m) => m.live))).toBe(true);
    expect(live.some((f) => f.name === "Learned and captured")).toBe(false);
  });

  it("should keep only weight-1 methods when the filter is light", () => {
    const light = filterToolboxFamilies(TOOLBOX_FAMILIES, "light");
    expect(light.flatMap((f) => f.methods).every((m) => m.weight === 1)).toBe(true);
  });
});
