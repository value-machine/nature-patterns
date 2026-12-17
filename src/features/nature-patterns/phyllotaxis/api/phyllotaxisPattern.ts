import type { CpuPattern } from "@/features/nature-patterns/types/naturePattern.types";

/** One leaf: distance from the centre (px), angle (radians), age (1 = oldest, outermost). */
export type Leaf = [radius: number, angle: number, age: number];

/**
 * Phyllotaxis: leaf i sits `turnDegrees` further round than leaf i − 1, at radius √i, so every
 * leaf covers the same area. Oldest (outermost) first, so younger leaves are drawn on top.
 */
export function placeLeaves(count: number, turnDegrees: number, maxRadius: number): Leaf[] {
  const leaves: Leaf[] = [];
  for (let i = count; i >= 1; i--) {
    leaves.push([Math.sqrt(i / count) * maxRadius, (i * turnDegrees * Math.PI) / 180, i / count]);
  }
  return leaves;
}

/** Where leaves are drawn: the centre of the rosette and the width of one leaf, in pixels. */
interface RosetteLayout {
  cx: number;
  cy: number;
  leafWidth: number;
}

/** The leaf blade in local space (tip along +x), tinted by age. */
function drawLeafBlade(
  ctx: CanvasRenderingContext2D,
  { l, s, age }: { l: number; s: number; age: number }
): void {
  ctx.fillStyle = `hsl(${150 - 70 * (1 - age)} ${26 + 18 * (1 - age)}% ${33 + 32 * (1 - age)}%)`;
  ctx.beginPath();
  ctx.moveTo(-l * 1.2, -s * 0.4);
  ctx.quadraticCurveTo(l * 0.3, -s * 0.85, l * 0.85, 0);
  ctx.quadraticCurveTo(l * 0.3, s * 0.85, -l * 1.2, s * 0.4);
  ctx.fill();
  ctx.strokeStyle = "rgba(240,245,220,.35)";
  ctx.lineWidth = Math.max(1, s * 0.07);
  ctx.beginPath();
  ctx.moveTo(-l, 0);
  ctx.lineTo(l * 0.7, 0);
  ctx.stroke();
}

/** One pointed leaf with its shadow; older leaves are longer and darker. */
function drawLeaf(
  ctx: CanvasRenderingContext2D,
  [r, t, age]: Leaf,
  { cx, cy, leafWidth: s }: RosetteLayout
): void {
  const l = s * (1.1 + 1.1 * age);
  ctx.save();
  ctx.translate(cx + Math.cos(t) * r, cy + Math.sin(t) * r);
  ctx.rotate(t);
  ctx.fillStyle = "rgba(20,32,24,.45)";
  ctx.beginPath();
  ctx.ellipse(-l * 0.25 + 2, 2, l, s * 0.62, 0, 0, 7);
  ctx.fill();
  drawLeafBlade(ctx, { l, s, age });
  ctx.restore();
}

/** Seed heads and leaf rosettes: the golden angle. */
export const phyllotaxisPattern: CpuPattern<Leaf[]> = {
  kind: "cpu",
  id: "phyllotaxis",
  name: "Seed heads and leaf rosettes",
  a: { label: "Turn per leaf (°)", min: 130, max: 145, initial: 137.5, step: 0.1 },
  b: { label: "Leaves", min: 40, max: 600, initial: 260, step: 1 },
  presets: [
    { label: "Golden angle", a: 137.5, b: 260 },
    { label: "Half a degree less", a: 137, b: 260 },
    { label: "A bit more", a: 138.2, b: 260 },
  ],
  text: {
    how: "Place each leaf a fixed turn further than the last one, and a little further out. Try 137.5°, then 137.0°.",
    formula: "angle = i · 137.5°,  radius = √i",
    why: "137.5° is the golden angle. It is the turn that avoids lining up for longest, so no leaf sits in another's shade.",
    goodFor:
      "Sunflowers, pine cones, agaves and palm crowns, or spreading a group of animals or items around a centre.",
  },
  make(width, height, { a, b }) {
    return placeLeaves(b, a, Math.min(width, height) * 0.47);
  },
  draw(ctx, leaves) {
    const { width, height } = ctx.canvas;
    ctx.fillStyle = "#b59a63";
    ctx.fillRect(0, 0, width, height);
    const layout = {
      cx: width / 2,
      cy: height / 2,
      leafWidth: (Math.min(width, height) * 0.47) / Math.sqrt(leaves.length),
    };
    for (const leaf of leaves) drawLeaf(ctx, leaf, layout);
  },
};
