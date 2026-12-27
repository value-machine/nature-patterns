import { describe, expect, it } from "vitest";
import {
  DEFAULT_EROSION,
  createErosionBrush,
  makeNoiseHills,
  rainOnLand,
  stepDroplet,
  type Droplet,
  type DropletRules,
  type HeightMap,
} from "@/features/nature-patterns/droplet-erosion/api/dropletErosion";
import { createSeededRandom } from "@/features/nature-patterns/services/seededRandom";

const SIZE = 16;
const total = (values: Float32Array): number => values.reduce((sum, v) => sum + v, 0);

/** A plane that falls towards larger x: 0.02 lower per cell. */
function tiltedPlane(): HeightMap {
  const heights = Float32Array.from({ length: SIZE * SIZE }, (_, k) => 1 - 0.02 * (k % SIZE));
  return { size: SIZE, heights };
}

const rules = (inertia = DEFAULT_EROSION.inertia): DropletRules => ({
  settings: { ...DEFAULT_EROSION, inertia },
  brush: createErosionBrush(2),
});

function dropAt(x: number, y: number, extra: Partial<Droplet> = {}): Droplet {
  return { x, y, dx: 0, dy: 0, speed: 1, water: 1, sediment: 0, ...extra };
}

describe("createErosionBrush", () => {
  it("should share the digging out over several cells when the radius is above 1", () => {
    const brush = createErosionBrush(2);
    expect(brush.share.length).toBeGreaterThan(4);
    expect(total(brush.share)).toBeCloseTo(1, 5);
  });
});

describe("stepDroplet", () => {
  it("should run downhill and pick up soil when the slope is steep and the drop is empty", () => {
    const map = tiltedPlane();
    const before = total(map.heights);
    const drop = dropAt(7.5, 7.5);
    const alive = stepDroplet(map, drop, rules());
    expect(alive).toBe(true);
    expect(drop.x).toBeCloseTo(8.5, 5);
    expect(drop.y).toBeCloseTo(7.5, 5);
    expect(drop.sediment).toBeGreaterThan(0);
    expect(drop.speed).toBeGreaterThan(1);
    expect(total(map.heights) + drop.sediment).toBeCloseTo(before, 4);
  });

  it("should lay soil down behind it when the next step goes uphill", () => {
    const map = tiltedPlane();
    const before = total(map.heights);
    // Running against the slope with almost full inertia: the drop climbs 0.02.
    const drop = dropAt(7.5, 7.5, { dx: -1, sediment: 0.05 });
    stepDroplet(map, drop, rules(0.999));
    expect(drop.x).toBeLessThan(7.5);
    expect(drop.sediment).toBeCloseTo(0.03, 4);
    expect(total(map.heights)).toBeCloseTo(before + 0.02, 4);
  });

  it("should lay down part of its load when it carries more than slow water can hold", () => {
    const drop = dropAt(7.5, 7.5, { sediment: 1 });
    stepDroplet(tiltedPlane(), drop, rules());
    // Capacity is 0.02 × 1 × 1 × 4 = 0.08; it drops 0.3 of the surplus.
    expect(drop.sediment).toBeCloseTo(1 - (1 - 0.08) * 0.3, 4);
  });

  it("should stop when the drop leaves the map or the ground is level", () => {
    expect(stepDroplet(tiltedPlane(), dropAt(14.5, 7.5), rules())).toBe(false);
    const flat = { size: SIZE, heights: new Float32Array(SIZE * SIZE).fill(0.5) };
    expect(stepDroplet(flat, dropAt(7.5, 7.5), rules())).toBe(false);
  });
});

describe("rainOnLand", () => {
  const rained = (drops: number, size = 96): Float32Array => {
    const map = makeNoiseHills(size, 2.6);
    rainOnLand(map, { drops, random: createSeededRandom(7), settings: { inertia: 0 } });
    return map.heights;
  };

  it("should make the same land every time when the seed is the same", () => {
    expect(rained(500)).toEqual(rained(500));
  });

  it("should only move or remove soil, never add any, when it rains", () => {
    expect(total(rained(3000))).toBeLessThan(total(makeNoiseHills(96, 2.6).heights));
  });

  it("should leave no one-cell spikes or trenches when the heaviest rain has dug", () => {
    // The map and the rain of the app at its highest rainfall.
    const size = 192;
    const heights = rained(24000, size);
    let spike = 0;
    for (let y = 1; y < size - 1; y++) {
      for (let x = 1; x < size - 1; x++) {
        const k = y * size + x;
        const around =
          (heights[k - 1] + heights[k + 1] + heights[k - size] + heights[k + size]) / 4;
        spike = Math.max(spike, Math.abs(heights[k] - around));
      }
    }
    // The hills are about 1 high. A one-cell brush gives above 0.05, which shows as ragged cuts.
    expect(spike).toBeLessThan(0.03);
  });

  it("should not cut a canyon at the rim when water runs off the map", () => {
    const size = 192;
    const before = makeNoiseHills(size, 3).heights;
    const map = makeNoiseHills(size, 3);
    rainOnLand(map, { drops: 24000, random: createSeededRandom(7) });
    let deepest = 0;
    for (let k = 0; k < before.length; k++) deepest = Math.max(deepest, before[k] - map.heights[k]);
    // Before the rim was protected this land lost more than its whole height (1.1) at the top edge.
    expect(deepest).toBeLessThan(0.4);
  });
});

describe("makeNoiseHills", () => {
  it("should keep every height between 0 and 1 when the hills are made", () => {
    const { heights } = makeNoiseHills(64, 3);
    expect(Math.min(...heights)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...heights)).toBeLessThanOrEqual(1);
    expect(Math.max(...heights) - Math.min(...heights)).toBeGreaterThan(0.4);
  });
});
