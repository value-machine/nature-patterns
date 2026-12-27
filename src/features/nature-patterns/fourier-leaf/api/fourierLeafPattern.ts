import type { CpuPattern } from "@/features/nature-patterns/types/naturePattern.types";
import { createSeededRandom } from "@/features/nature-patterns/services/seededRandom";
import {
  scatterLeaves,
  type PlacedLeaf,
} from "@/features/nature-patterns/fourier-leaf/api/leafOutline";
import algorithmSource from "@/features/nature-patterns/fourier-leaf/api/leafOutline.ts?raw";

/** Traces the edge of a leaf (leaf units) as one closed path. */
function traceOutline(ctx: CanvasRenderingContext2D, outline: number[]): void {
  ctx.beginPath();
  ctx.moveTo(outline[0], outline[1]);
  for (let i = 2; i < outline.length; i += 2) ctx.lineTo(outline[i], outline[i + 1]);
  ctx.closePath();
}

/** Leaf colour from its tint: green through yellow and orange to a dull red, as leaves turn. */
function leafColour(tint: number, lightness: number): string {
  const hue = 105 - 95 * tint;
  return `hsl(${hue} ${46 + 22 * tint}% ${lightness + 10 * Math.sin(tint * Math.PI)}%)`;
}

/** Stalk, midrib and side veins, in a lighter tone of the leaf. */
function drawVeins(ctx: CanvasRenderingContext2D, leaf: PlacedLeaf, pixel: number): void {
  const { midrib, veins } = leaf;
  ctx.strokeStyle = leafColour(leaf.tint, 62);
  ctx.lineCap = "round";
  ctx.lineWidth = Math.max(1.2 * pixel, 0.022);
  ctx.beginPath();
  // The stalk: the midrib carried on past the blade.
  ctx.moveTo(midrib[0] - 0.3, midrib[1] + (midrib[1] - midrib[3]) * 3);
  for (let i = 0; i < midrib.length; i += 2) ctx.lineTo(midrib[i], midrib[i + 1]);
  ctx.stroke();
  ctx.lineWidth = Math.max(0.8 * pixel, 0.011);
  ctx.beginPath();
  for (let i = 0; i < veins.length; i += 4) {
    ctx.moveTo(veins[i], veins[i + 1]);
    ctx.lineTo(veins[i + 2], veins[i + 3]);
  }
  ctx.stroke();
}

/** Darkens the half on one side of the midrib, inside the outline traced last. */
function shadeHalfBlade(ctx: CanvasRenderingContext2D, { outline, midrib }: PlacedLeaf): void {
  ctx.save();
  ctx.clip();
  ctx.beginPath();
  ctx.moveTo(outline[0], outline[1]);
  for (let i = 2; i <= outline.length / 2; i += 2) ctx.lineTo(outline[i], outline[i + 1]);
  for (let i = midrib.length - 2; i >= 0; i -= 2) ctx.lineTo(midrib[i], midrib[i + 1]);
  ctx.fillStyle = "rgba(10,20,10,.16)";
  ctx.fill();
  ctx.restore();
}

/** One leaf: soft shadow, blade, one half a little darker (the blade folds along the midrib), veins. */
function drawLeaf(ctx: CanvasRenderingContext2D, leaf: PlacedLeaf): void {
  ctx.save();
  ctx.translate(leaf.x, leaf.y);
  ctx.rotate(leaf.turn);
  ctx.scale(leaf.size, leaf.size);
  traceOutline(ctx, leaf.outline);
  ctx.shadowColor = "rgba(0,0,0,.5)";
  ctx.shadowBlur = leaf.size * 0.09;
  ctx.shadowOffsetX = leaf.size * 0.04;
  ctx.shadowOffsetY = leaf.size * 0.05;
  ctx.fillStyle = leafColour(leaf.tint, 38);
  ctx.fill();
  ctx.shadowColor = "transparent";
  shadeHalfBlade(ctx, leaf);
  drawVeins(ctx, leaf, 1 / leaf.size);
  ctx.restore();
}

/** Leaf shapes: an outline from a sum of waves. */
export const fourierLeafPattern: CpuPattern<PlacedLeaf[]> = {
  kind: "cpu",
  id: "fourier-leaf",
  name: "Leaf shapes from a sum of waves",
  subject: "plants",
  a: { label: "Lobes", min: 1, max: 9, initial: 5, step: 2 },
  b: { label: "Lobe depth", min: 0, max: 0.6, initial: 0.36 },
  presets: [
    { label: "Maple", a: 5, b: 0.36 },
    { label: "Finger maple", a: 7, b: 0.6 },
    { label: "Plain leaf", a: 1, b: 0.08 },
  ],
  text: {
    how: "Walk once round the leaf and let the distance to its edge go up and down as a few waves added together: slow waves for the overall shape, one wave for the lobes, a fast small one for the saw edge. Width, tip, teeth and bend are drawn at random for each leaf.",
    formula: "radius(θ) = oval(θ) · (1 + Σ aₖ · cos(k·θ + φₖ))",
    why: "Botanists describe real leaf outlines with sums of waves too (elliptic Fourier descriptors, a close relative of this formula): a handful of waves tells an oak from a maple. The lobe count is odd because a leaf has one lobe at the tip and the rest in pairs.",
    goodFor:
      "Leaf sprites and meshes for trees, bushes, ivy and forest floors; petals and feathers with other numbers. Cost: about 30 leaves × 360 edge points × 7 waves, twice (edge and veins), on the processor, once per slider change.",
  },
  copy: {
    algorithmSource,
    usesRandom: true,
    entry: "scatterLeafShapes",
    example: ({
      a,
      b,
    }) => `/** A scatter of leaves over \`width\` × \`height\` pixels; draw each \`outline\` at \`x\`, \`y\`, turned by \`turn\`, scaled by \`size\`. */
export function scatterLeafShapes(width: number, height: number): PlacedLeaf[] {
  return scatterLeaves({
    width,
    height,
    lobes: ${a},
    lobeDepth: ${b},
    random: createSeededRandom(12),
  });
}`,
  },
  make(width, height, { a, b }) {
    return scatterLeaves({
      width,
      height,
      lobes: a,
      lobeDepth: b,
      random: createSeededRandom(12),
    });
  },
  draw(ctx, leaves) {
    const { width, height } = ctx.canvas;
    ctx.fillStyle = "#23292a";
    ctx.fillRect(0, 0, width, height);
    for (const leaf of leaves) drawLeaf(ctx, leaf);
  },
};
