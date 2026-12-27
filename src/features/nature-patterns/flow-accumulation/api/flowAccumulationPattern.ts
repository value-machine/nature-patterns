import type { CpuPattern } from "@/features/nature-patterns/types/naturePattern.types";
import { createSeededRandom } from "@/features/nature-patterns/services/seededRandom";
import {
  growRiverBasin,
  type RiverBasin,
} from "@/features/nature-patterns/flow-accumulation/api/riverDrainage";
import algorithmSource from "@/features/nature-patterns/flow-accumulation/api/riverDrainage.ts?raw";
import { paintBasin } from "@/features/nature-patterns/flow-accumulation/api/basinPainting";

/** Seed of the hills: the same land on every visit. */
const LAND_SEED = 42;

/** A river basin from above: equal rain on every cell, added up on its way downhill. */
export const flowAccumulationPattern: CpuPattern<RiverBasin> = {
  kind: "cpu",
  id: "flow-accumulation",
  name: "River basin",
  subject: "water",
  a: { label: "Rainfall", min: 0.2, max: 3, initial: 1 },
  b: { label: "Lean of the land", min: 0, max: 1, initial: 0.5 },
  presets: [
    { label: "Dry season", a: 0.25, b: 0.5 },
    { label: "Wet season", a: 2.8, b: 0.5 },
    { label: "Hills, many ways out", a: 1, b: 0 },
    { label: "One long slope", a: 1.2, b: 1 },
  ],
  text: {
    how: "Rain falls equally on every cell of a height map. Each cell passes its water to its steepest neighbour, and pits fill until they spill over, so all water finds a way out. Adding up what passes through each cell shows where the rivers run.",
    formula: "flow = own rain + flow of every cell that drains here;  width ∝ √flow",
    why: "Water that has met stays together, so small streams keep joining and the line that carries most of the land's rain becomes the main river. More water also cuts deeper, which draws the land around it in.",
    goodFor:
      "Rivers on a generated map that really run downhill, valleys and passes for roads, fertile ground along the water, places for towns, bridges and mills.",
  },
  copy: {
    algorithmSource,
    usesRandom: true,
    entry: "makeRiverBasin",
    example: ({
      a,
      b,
    }) => `/** Land and rivers for \`width\` × \`height\`: { land: { x, y, height, receiver, flow, … }, rivers: [{ points, widths }, …] }. */
export function makeRiverBasin(width: number, height: number): RiverBasin {
  return growRiverBasin({
    width,
    height,
    rainfall: ${a},
    lean: ${b},
    random: createSeededRandom(${LAND_SEED}),
  });
}`,
  },
  make(width, height, { a, b }) {
    return growRiverBasin({
      width,
      height,
      rainfall: a,
      lean: b,
      random: createSeededRandom(LAND_SEED),
    });
  },
  draw(ctx, basin) {
    const image = ctx.createImageData(basin.width, basin.height);
    image.data.set(paintBasin(basin));
    ctx.putImageData(image, 0, 0);
  },
};
