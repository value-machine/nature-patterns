import { describe, expect, it } from "vitest";
import {
  enlargeField,
  paintBasin,
} from "@/features/nature-patterns/flow-accumulation/api/basinPainting";
import { growRiverBasin } from "@/features/nature-patterns/flow-accumulation/api/riverDrainage";
import { createSeededRandom } from "@/features/nature-patterns/services/seededRandom";

describe("enlargeField", () => {
  it("should keep an even slope even when it is enlarged", () => {
    const values = Float32Array.from({ length: 100 }, (_, i) => i % 10);
    const wide = enlargeField({ cols: 10, rows: 10, x0: -10, y0: -10, step: 10, values }, 60, 4);
    for (let p = 1; p < 60; p++) expect(wide[p] - wide[p - 1]).toBeCloseTo(0.1, 3);
  });
});

describe("paintBasin", () => {
  it("should paint blue water on the largest river and warm land far from it when painted", () => {
    const basin = growRiverBasin({
      width: 200,
      height: 160,
      rainfall: 1,
      lean: 0.5,
      random: createSeededRandom(42),
    });
    const pixels = paintBasin(basin);
    expect(pixels).toHaveLength(200 * 160 * 4);
    let widest = { width: 0, x: 0, y: 0 };
    for (const { points, widths } of basin.rivers) {
      widths.forEach((width, i) => {
        const [x, y] = [points[i * 2], points[i * 2 + 1]];
        if (width > widest.width && x > 2 && y > 2 && x < 198 && y < 158) widest = { width, x, y };
      });
    }
    const at = (Math.floor(widest.y) * 200 + Math.floor(widest.x)) * 4;
    expect(pixels[at + 2]).toBeGreaterThan(pixels[at] * 1.5);
    let warm = 0;
    for (let i = 0; i < pixels.length; i += 4) if (pixels[i] > pixels[i + 2] * 1.2) warm++;
    expect(warm / (200 * 160)).toBeGreaterThan(0.5);
  });
});
