import type { CpuPattern } from "@/features/nature-patterns/types/naturePattern.types";
import { createSeededRandom } from "@/features/nature-patterns/services/seededRandom";
import {
  makeNoiseHills,
  rainOnLand,
} from "@/features/nature-patterns/droplet-erosion/api/dropletErosion";
import { shadeRelief } from "@/features/nature-patterns/droplet-erosion/api/reliefShading";
import algorithmSource from "@/features/nature-patterns/droplet-erosion/api/dropletErosion.ts?raw";

/** Cells along one side of the height map. Fixed, so the cost does not grow with the screen. */
const LAND_CELLS = 192;
/** The picture is shaded at most this many pixels wide or high, then enlarged by the browser. */
const MAX_SHADED_PIXELS = 640;

/** The land before and after the rain. */
interface ErodedLand {
  size: number;
  heights: Float32Array;
  /** What the rain changed per cell: below 0 dug away, above 0 sediment laid down. */
  change: Float32Array;
}

/** Eroded land: thousands of raindrops run downhill over noise hills, digging and dropping soil. */
export const dropletErosionPattern: CpuPattern<ErodedLand> = {
  kind: "cpu",
  id: "droplet-erosion",
  subject: "ground",
  name: "Land shaped by rain",
  a: { label: "Rainfall (drops)", min: 0, max: 24000, initial: 8000, step: 500 },
  b: { label: "Inertia", min: 0, max: 0.9, initial: 0 },
  text: {
    how: "Smooth noise hills, then rain. Each drop runs downhill for about 40 steps. Fast water on a steep slope digs; slow or overloaded water drops its soil again. Gullies and sediment fans appear by themselves.",
    formula: "carry ≤ slope × speed × water · dig if under, drop if over",
    why: "Real hills are cut the same way: water gathers in any dent, a deeper dent gathers more water, and the soil ends up where the water slows down.",
    goodFor:
      "Height maps that look weathered instead of like plain noise: mountains, badlands, dunes after rain, river valleys. Also a ready map of where soil gathers, for placing plants or mud.",
  },
  copy: {
    algorithmSource,
    usesRandom: true,
    entry: "makeErodedLand",
    example: ({ a, b }) => `/**
 * Noise hills after rain, as a ${LAND_CELLS} × ${LAND_CELLS} height map (row by row, about 0 to 1) and what
 * the rain changed per cell. The size of the output does not matter: enlarge the map to fit.
 */
export function makeErodedLand(
  _width: number,
  _height: number
): { size: number; heights: Float32Array; change: Float32Array } {
  const land = makeNoiseHills(${LAND_CELLS}, 2.6);
  const before = land.heights.slice();
  rainOnLand(land, { drops: ${a}, random: createSeededRandom(7), settings: { inertia: ${b} } });
  return { ...land, change: land.heights.map((h, k) => h - before[k]) };
}`,
  },
  make(_width, _height, { a, b }) {
    const land = makeNoiseHills(LAND_CELLS, 2.6);
    const before = land.heights.slice();
    rainOnLand(land, { drops: a, random: createSeededRandom(7), settings: { inertia: b } });
    return { ...land, change: land.heights.map((h, k) => h - before[k]) };
  },
  draw(ctx, land) {
    const { width, height } = ctx.canvas;
    const scale = Math.min(1, MAX_SHADED_PIXELS / Math.max(width, height));
    const small = document.createElement("canvas");
    small.width = Math.max(1, Math.round(width * scale));
    small.height = Math.max(1, Math.round(height * scale));
    const image = new ImageData(small.width, small.height);
    image.data.set(shadeRelief(land, small.width, small.height));
    small.getContext("2d")?.putImageData(image, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(small, 0, 0, width, height);
  },
};
