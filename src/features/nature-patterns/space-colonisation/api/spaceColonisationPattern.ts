import type { CpuPattern } from "@/features/nature-patterns/types/naturePattern.types";
import { createSeededRandom } from "@/features/nature-patterns/services/seededRandom";
import {
  growLeafVeins,
  type VeinedLeaf,
} from "@/features/nature-patterns/space-colonisation/api/leafVenation";
import leafOutlineSource from "@/features/nature-patterns/fourier-leaf/api/leafOutline.ts?raw";
import placementSource from "@/features/nature-patterns/poisson-disc/api/poissonDiscPlacement.ts?raw";
import veinGrowthSource from "@/features/nature-patterns/space-colonisation/api/veinGrowth.ts?raw";
import leafVenationSource from "@/features/nature-patterns/space-colonisation/api/leafVenation.ts?raw";

/** Green that is a little lighter towards the tip, which lies opposite the stalk. */
function bladeGreen(ctx: CanvasRenderingContext2D, { stalk, tip }: VeinedLeaf): CanvasGradient {
  const green = ctx.createLinearGradient(stalk[0], stalk[1], tip[0], tip[1]);
  green.addColorStop(0, "#2f6b34");
  green.addColorStop(1, "#4c8a3c");
  return green;
}

/** The blade with a soft shadow on the ground. */
function drawBlade(ctx: CanvasRenderingContext2D, leaf: VeinedLeaf): void {
  const { outline, length } = leaf;
  ctx.save();
  // Second copy of tracing a closed outline: `traceOutline` in `fourier-leaf/api/fourierLeafPattern.ts`.
  ctx.beginPath();
  for (let i = 0; i < outline.length; i += 2) ctx.lineTo(outline[i], outline[i + 1]);
  ctx.closePath();
  ctx.shadowColor = "rgba(0,0,0,.55)";
  ctx.shadowBlur = length * 0.04;
  ctx.shadowOffsetX = length * 0.012;
  ctx.shadowOffsetY = length * 0.016;
  ctx.fillStyle = bladeGreen(ctx, leaf);
  ctx.fill();
  ctx.restore();
}

/** Width classes the veins are drawn in: a handful of paths instead of one stroke per piece. */
const WIDTH_CLASSES = 13;

/** Vein colour: fine veins are closer to the green of the blade, thick ones pale. */
function veinColour(width: number): string {
  const pale = Math.min(1, 0.5 + (width - 1) / 3);
  return `rgb(${Math.round(98 + 126 * pale)} ${Math.round(150 + 84 * pale)} ${Math.round(84 + 100 * pale)})`;
}

/** Adds to the current path every piece of vein whose width is in [`low`, `high`). */
function traceVeins(
  { nodes, parents, widths }: VeinedLeaf["veins"],
  low: number,
  high: number
): Path2D {
  const path = new Path2D();
  for (let k = 1; k < parents.length; k++) {
    if (widths[k] < low || widths[k] >= high) continue;
    path.moveTo(nodes[2 * parents[k]], nodes[2 * parents[k] + 1]);
    path.lineTo(nodes[2 * k], nodes[2 * k + 1]);
  }
  return path;
}

/** Veins from thin to thick, so the thick ones lie on top; the stalk is as wide as the thickest. */
function drawVeins(ctx: CanvasRenderingContext2D, { veins, stalk, length }: VeinedLeaf): void {
  const unit = length / 550;
  const widest = veins.widths[0];
  const classWidth = (widest - 1) / (WIDTH_CLASSES - 1) || 1;
  ctx.lineCap = "round";
  for (let s = 0; s < WIDTH_CLASSES; s++) {
    const width = 1 + s * classWidth;
    const path = traceVeins(veins, width - classWidth / 2, width + classWidth / 2);
    if (s === WIDTH_CLASSES - 1) {
      path.moveTo(stalk[0], stalk[1]);
      path.lineTo(stalk[2], stalk[3]);
    }
    ctx.strokeStyle = veinColour(width);
    ctx.lineWidth = Math.max(0.7, unit * width);
    ctx.stroke(path);
  }
}

/** Leaf veins: grown towards evenly spread points until the blade is filled. */
export const spaceColonisationPattern: CpuPattern<VeinedLeaf> = {
  kind: "cpu",
  id: "space-colonisation",
  subject: "plants",
  name: "Leaf veins that grow to fill the blade",
  a: { label: "Growth points", min: 200, max: 2000, initial: 1000, step: 100 },
  b: { label: "Kill distance (% of leaf)", min: 0.6, max: 4, initial: 1.2, step: 0.1 },
  presets: [
    { label: "Fine veins", a: 2000, b: 0.6 },
    { label: "Main veins only", a: 400, b: 3 },
  ],
  text: {
    how: "Spread points evenly through the blade: places that still need water. Each point pulls on the nearest spot of a vein, and every pulled spot grows a new piece of vein, one small step towards the average of its points: at a vein's end that makes it longer, on its side it starts a branch. A point is taken away once a vein comes within the kill distance. Repeat until no point is left, trim the shortest stubs, then make each vein as thick as what it feeds.",
    formula:
      "new piece = spot + step · average direction to its points;   width³ = sum of branch widths³",
    why: "A growing leaf makes a hormone (auxin) wherever it has no vein nearby; new veins grow towards it and drain it. So veins compete for open space and end up evenly spread, never crossing. The midrib comes for free: at first every point pulls on the stalk, so the first vein heads straight for the middle of the blade. Real fine veins also join into loops; these stay open.",
    goodFor:
      "Leaf and petal veins, insect wings, roots and tree crowns that fill a shape, rivers that drain a map, cracks or lightning reaching for targets. Cost: about half goes to spreading the points (darts thrown until 2,500 miss in a row); the growth compares every point with each new piece of vein once, up to about four million comparisons. On the processor, once per slider change.",
  },
  copy: {
    algorithmSource: [
      leafOutlineSource,
      placementSource,
      veinGrowthSource,
      leafVenationSource,
    ].join("\n\n"),
    usesRandom: true,
    entry: "growVeinedLeaf",
    example: ({
      a,
      b,
    }) => `/** One leaf filling \`width\` × \`height\` pixels: draw \`outline\`, then a line from each of \`veins.nodes\` to its parent, \`veins.widths\` times the width you want for a tip. */
export function growVeinedLeaf(width: number, height: number): VeinedLeaf {
  return growLeafVeins({
    width,
    height,
    growthPoints: ${a},
    killPercent: ${b},
    random: createSeededRandom(7),
  });
}`,
  },
  make(width, height, { a, b }) {
    return growLeafVeins({
      width,
      height,
      growthPoints: a,
      killPercent: b,
      random: createSeededRandom(7),
    });
  },
  draw(ctx, leaf) {
    ctx.fillStyle = "#1d2422";
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    drawBlade(ctx, leaf);
    drawVeins(ctx, leaf);
  },
};
