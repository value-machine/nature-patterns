import type { CpuPattern } from "@/features/nature-patterns/types/naturePattern.types";
import { createSeededRandom } from "@/features/nature-patterns/services/seededRandom";
import {
  placeSpacedPoints,
  type SpacedPoint,
} from "@/features/nature-patterns/poisson-disc/api/poissonDiscPlacement";
import {
  drawForestFloor,
  drawTreeCrown,
} from "@/features/nature-patterns/poisson-disc/api/treeCrownPainting";
import algorithmSource from "@/features/nature-patterns/poisson-disc/api/poissonDiscPlacement.ts?raw";

/** Left half: random places. Right half: the same kind of trees, spaced. */
interface SpacedTrees {
  spaced: SpacedPoint[];
  random: SpacedPoint[];
}

/** Trees that keep their distance: random placement (left) against Poisson-disc spacing (right). */
export const poissonDiscPattern: CpuPattern<SpacedTrees> = {
  kind: "cpu",
  id: "poisson-disc",
  name: "Trees that keep their distance",
  subject: "plants",
  a: { label: "Room per tree", min: 0.03, max: 0.12, initial: 0.06 },
  b: { label: "Open places", min: 0, max: 1, initial: 0 },
  text: {
    how: "Left: every tree picks a random place. Right: the same kind of trees, but a tree is refused if another stands too close.",
    formula: "accept only if distance ≥ room",
    why: "Crowns and roots compete for light and water, so a young tree in the shadow of another dies.",
    goodFor:
      "Forests, rocks, bushes, camps or villages that keep their distance: close together in good ground, far apart on poor ground. The cost shown is for choosing the places; painting the trees here comes on top.",
  },
  copy: {
    algorithmSource,
    usesRandom: true,
    entry: "placeTrees",
    example: ({
      a,
      b,
    }) => `/** Places trees over an area of \`width\` × \`height\` pixels; each is [x, y, radius]. */
export function placeTrees(width: number, height: number): SpacedPoint[] {
  return placeSpacedPoints({
    width,
    height,
    gap: ${a} * height * 1.2,
    vary: ${b},
    random: createSeededRandom(5),
  });
}`,
  },
  make(width, height, { a, b }) {
    const gap = a * height * 1.2;
    const spaced = placeSpacedPoints({
      width: width / 2,
      height,
      gap,
      vary: b,
      random: createSeededRandom(5),
    });
    const rnd = createSeededRandom(9);
    const random = spaced.map((): SpacedPoint => [rnd() * (width / 2), rnd() * height, gap * 0.42]);
    return { spaced, random };
  },
  draw(ctx, { spaced, random }) {
    const { width, height } = ctx.canvas;
    // Thousands of tiny shapes: painted on the processor (`willReadFrequently`), then copied over
    // once. Sent to the graphics chip one by one they took over ten times as long.
    const sheet = document.createElement("canvas");
    sheet.width = width;
    sheet.height = height;
    const paint = sheet.getContext("2d", { willReadFrequently: true });
    if (!paint) return;
    drawForestFloor(paint);
    const drawHalf = (trees: SpacedPoint[], left: number, firstIndex: number): void => {
      paint.save();
      paint.beginPath();
      paint.rect(left, 0, width / 2, height);
      paint.clip();
      trees.forEach(([x, y, r], i) => drawTreeCrown(paint, [x + left, y, r], firstIndex + i));
      paint.restore();
    };
    drawHalf(random, 0, 0);
    drawHalf(spaced, width / 2, random.length); // its own numbers, so no tree is painted twice
    paint.fillStyle = "#f4f6e6";
    paint.fillRect(width / 2 - 1, 0, 3, height);
    ctx.drawImage(sheet, 0, 0);
  },
};
