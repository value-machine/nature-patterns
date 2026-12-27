import { beforeAll, describe, expect, it } from "vitest";
import { createSeededRandom } from "@/features/nature-patterns/services/seededRandom";
import {
  addUpFlow,
  findDrainage,
  growRiverBasin,
  type RiverBasin,
} from "@/features/nature-patterns/flow-accumulation/api/riverDrainage";

const grow = (rainfall = 1, lean = 0.5): RiverBasin =>
  growRiverBasin({ width: 160, height: 120, rainfall, lean, random: createSeededRandom(42) });

/** A plain square grid of points one apart, with the given heights. */
function gridLand(cols: number, heights: number[]): Parameters<typeof findDrainage> {
  const at = Float32Array.from(heights.keys());
  const shape = {
    cols,
    rows: heights.length / cols,
    x: at.map((i) => i % cols),
    y: at.map((i) => Math.floor(i / cols)),
  };
  return [shape, Float32Array.from(heights)];
}

describe("findDrainage and addUpFlow", () => {
  it("should send water to the steepest neighbour when the land slopes", () => {
    // prettier-ignore
    const land = gridLand(5, [
      9, 9, 9, 9, 9,
      9, 8, 7, 8, 9,
      9, 7, 5, 6, 1,
      9, 8, 7, 8, 9,
      9, 9, 9, 9, 9,
    ]);
    const { receiver } = findDrainage(...land);
    expect(receiver[12]).toBe(13);
    expect(receiver[13]).toBe(14);
    expect(receiver[14]).toBe(-1);
  });

  it("should fill a pit to its lowest way out when no neighbour is lower", () => {
    // prettier-ignore
    const land = gridLand(5, [
      9, 9, 9, 9, 9,
      9, 9, 9, 9, 9,
      9, 0, 4, 3, 2,
      9, 9, 9, 9, 9,
      9, 9, 9, 9, 9,
    ]);
    const { receiver, order } = findDrainage(...land);
    expect([receiver[11], receiver[12], receiver[13]]).toEqual([12, 13, 14]);
    const flow = addUpFlow(receiver, order);
    // The nine inner cells and the way out itself: ten cells of rain.
    expect(flow[14] * 25).toBeCloseTo(10);
  });
});

describe("growRiverBasin", () => {
  let basin: RiverBasin;
  beforeAll(() => {
    basin = grow();
  });

  it("should let all rain leave over the rim when the flow is added up", () => {
    const { receiver, flow } = basin.land;
    let out = 0;
    receiver.forEach((to, i) => (out += to < 0 ? flow[i] : 0));
    expect(out).toBeCloseTo(1, 3);
  });

  it("should run downhill to the rim from every point when the valleys are cut", () => {
    const { cols, rows, height, receiver } = basin.land;
    const uphill = receiver.filter((to, i) => to >= 0 && height[i] <= height[to]);
    expect(uphill).toHaveLength(0);
    receiver.forEach((to, i) => {
      if (to >= 0) return;
      const c = i % cols;
      const r = (i - c) / cols;
      expect(c === 0 || r === 0 || c === cols - 1 || r === rows - 1).toBe(true);
    });
  });

  it("should widen every river downstream when streams join it", () => {
    for (const { widths } of basin.rivers) {
      const narrowing = widths.filter((w, i) => i > 0 && w < widths[i - 1] * 0.98 - 1e-3);
      expect(narrowing).toHaveLength(0);
    }
  });

  it("should end every river on another river or outside the picture when it is traced", () => {
    const { rivers, width, height } = basin;
    rivers.forEach((river, i) => {
      const [x, y] = river.points.slice(-2);
      if (x < 0 || y < 0 || x > width || y > height) return;
      const joins = rivers.some(
        ({ points }, k) =>
          k !== i &&
          points.some((px, j) => j % 2 === 0 && Math.hypot(px - x, points[j + 1] - y) < 0.01)
      );
      expect(joins, `river ${i} at ${x}, ${y}`).toBe(true);
    });
  });

  it("should bend without grid corners when a river is drawn", () => {
    let sharpest = 0;
    for (const { points } of basin.rivers) {
      // Not the last piece: it lies inside the river the stream joins.
      for (let i = 4; i < points.length - 2; i += 2) {
        const ax = points[i - 2] - points[i - 4];
        const ay = points[i - 1] - points[i - 3];
        const bx = points[i] - points[i - 2];
        const by = points[i + 1] - points[i - 1];
        const turn = Math.abs(Math.atan2(ax * by - ay * bx, ax * bx + ay * by));
        sharpest = Math.max(sharpest, turn);
      }
    }
    // A grid path turns by 45 degrees or more at once.
    expect((sharpest * 180) / Math.PI).toBeLessThan(30);
  });

  it("should feed more streams from the same land when it rains more", () => {
    const wet = grow(3);
    expect(wet.land.flow).toEqual(basin.land.flow);
    expect(wet.rivers.length).toBeGreaterThan(basin.rivers.length * 1.4);
    expect(grow(0.2).rivers.length).toBeLessThan(basin.rivers.length * 0.6);
  });
});
