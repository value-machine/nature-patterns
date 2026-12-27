import { describe, expect, it } from "vitest";
import {
  enlargeSmooth,
  shadeRelief,
} from "@/features/nature-patterns/droplet-erosion/api/reliefShading";

describe("enlargeSmooth", () => {
  it("should keep a level field level when it is enlarged", () => {
    const out = enlargeSmooth(new Float32Array(64).fill(0.4), 8, {
      width: 30,
      height: 20,
      edge: 1,
    });
    expect(out).toHaveLength(600);
    for (const v of out) expect(v).toBeCloseTo(0.4, 5);
  });

  it("should rise without steps when the field is an even slope", () => {
    const size = 8;
    const slope = Float32Array.from({ length: size * size }, (_, k) => (k % size) / size);
    const out = enlargeSmooth(slope, size, { width: 40, height: 40, edge: 1 });
    const steps = Array.from({ length: 39 }, (_, x) => out[x + 1] - out[x]);
    // Each pixel is 5 / 40 of a cell, and a cell rises 1 / 8.
    for (const step of steps) expect(step).toBeCloseTo(5 / 40 / 8, 4);
  });
});

describe("shadeRelief", () => {
  it("should give one opaque pixel per output pixel when the land is painted", () => {
    const size = 16;
    const heights = Float32Array.from({ length: size * size }, (_, k) => (k % size) / size);
    const pixels = shadeRelief({ size, heights, change: new Float32Array(size * size) }, 24, 16);
    expect(pixels).toHaveLength(24 * 16 * 4);
    for (let k = 3; k < pixels.length; k += 4) expect(pixels[k]).toBe(255);
  });

  it("should paint a slope facing the light brighter than one facing away", () => {
    const size = 16;
    const flat = new Float32Array(size * size);
    const towards = Float32Array.from({ length: size * size }, (_, k) => 0.3 + 0.02 * (k % size));
    const away = Float32Array.from({ length: size * size }, (_, k) => 0.6 - 0.02 * (k % size));
    const middle = (heights: Float32Array): number =>
      shadeRelief({ size, heights, change: flat }, 16, 16)[(8 * 16 + 8) * 4 + 1];
    // Light comes from the upper left: ground that rises to the right faces away from it.
    expect(middle(away)).toBeGreaterThan(middle(towards));
  });
});
