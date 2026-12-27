// One leaf with grown veins: the outline from `leafOutline`, growth points from `placeSpacedPoints`,
// the veins from `growVeins`. In the app these come from three files; a copy holds all of them.
import {
  leafOutline,
  type LeafShape,
} from "@/features/nature-patterns/fourier-leaf/api/leafOutline";
import { placeSpacedPoints } from "@/features/nature-patterns/poisson-disc/api/poissonDiscPlacement";
import {
  growVeins,
  isInsideOutline,
  type VeinNet,
} from "@/features/nature-patterns/space-colonisation/api/veinGrowth";

/** A leaf and its veins, in pixels. */
export interface VeinedLeaf {
  /** The edge of the blade as x, y, x, y, … once round, starting where the stalk joins. */
  outline: number[];
  /** The stalk: x1, y1 where it joins the blade (vein node 0), x2, y2 its free end. */
  stalk: number[];
  /** The tip of the blade: x, y. */
  tip: number[];
  /** Length of the blade, from where the stalk joins to the tip. */
  length: number;
  veins: VeinNet;
}

/** The blade: a plain leaf, widest below the middle, with a drawn-out tip and a slight bend. */
const VEINED_LEAF_SHAPE: LeafShape = {
  lobes: 1,
  lobeDepth: 0,
  lobeSharpness: 0,
  widthRatio: 0.62,
  tip: 0.45,
  heart: 0.12,
  egg: -0.12,
  lean: 0.015,
  teeth: 0,
  toothDepth: 0,
  bend: 0.05,
};

/** Points on the edge of the blade. */
const BLADE_EDGE_POINTS = 360;
/** Length of the stalk, in leaf units (the blade is about 1.8 long). */
const STALK_LENGTH = 0.22;
/** A vein grows this share of the leaf's length per step. */
const STEP_SHARE = 0.006;
/** Points per gap² of area when darts are thrown until they keep missing: points ≈ 0.62 · area / gap². */
const PACKING = 0.62;

/** Smallest and largest x and y of points given as x, y, x, y, … */
function boundsOf(points: number[]): { minX: number; maxX: number; minY: number; maxY: number } {
  const bounds = { minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity };
  for (let i = 0; i < points.length; i += 2) {
    bounds.minX = Math.min(bounds.minX, points[i]);
    bounds.maxX = Math.max(bounds.maxX, points[i]);
    bounds.minY = Math.min(bounds.minY, points[i + 1]);
    bounds.maxY = Math.max(bounds.maxY, points[i + 1]);
  }
  return bounds;
}

/** Area inside a closed outline (shoelace formula). */
function outlineArea(outline: number[]): number {
  let twice = 0;
  for (let i = 0, j = outline.length - 2; i < outline.length; j = i, i += 2)
    twice += outline[j] * outline[i + 1] - outline[i] * outline[j + 1];
  return Math.abs(twice) / 2;
}

/**
 * The blade and its stalk, turned and scaled to fill `width` × `height` pixels: tip up on a tall
 * area, tip to the right on a wide one.
 */
function fitLeaf(width: number, height: number): Omit<VeinedLeaf, "veins"> {
  const unit = leafOutline(VEINED_LEAF_SHAPE, BLADE_EDGE_POINTS);
  unit.push(unit[0] - STALK_LENGTH, unit[1]);
  const [cos, sin] = height >= width ? [0, -1] : [1, 0];
  const turned = unit.map((_, i) =>
    i % 2 ? unit[i - 1] * sin + unit[i] * cos : unit[i] * cos - unit[i + 1] * sin
  );
  const { minX, maxX, minY, maxY } = boundsOf(turned);
  const size = Math.min((width * 0.92) / (maxX - minX), (height * 0.92) / (maxY - minY));
  const placed = turned.map(
    (v, i) =>
      (i % 2 ? height / 2 - ((minY + maxY) / 2) * size : width / 2 - ((minX + maxX) / 2) * size) +
      v * size
  );
  const stalkEnd = placed.splice(-2);
  // The edge starts at the stalk end (angle −π), so the tip (angle 0) is half-way round.
  const tip = [placed[BLADE_EDGE_POINTS], placed[BLADE_EDGE_POINTS + 1]];
  return {
    outline: placed,
    stalk: [placed[0], placed[1], ...stalkEnd],
    tip,
    length: Math.hypot(tip[0] - placed[0], tip[1] - placed[1]),
  };
}

/**
 * One leaf filling `width` × `height` pixels, with veins grown by space colonisation: about
 * `growthPoints` points are spread evenly in the blade (Poisson disc), and the veins grow from the
 * stalk until each point has a vein within `killPercent` % of the blade's length; the shortest
 * stubs are then trimmed.
 */
export function growLeafVeins({
  width,
  height,
  growthPoints,
  killPercent,
  random,
}: {
  width: number;
  height: number;
  growthPoints: number;
  killPercent: number;
  random: () => number;
}): VeinedLeaf {
  const leaf = fitLeaf(width, height);
  const { minX, maxX, minY, maxY } = boundsOf(leaf.outline);
  const spaced = placeSpacedPoints({
    width: maxX - minX,
    height: maxY - minY,
    gap: Math.sqrt((PACKING * outlineArea(leaf.outline)) / growthPoints),
    vary: 0,
    random,
  });
  const points: number[] = [];
  for (const [x, y] of spaced)
    if (isInsideOutline(leaf.outline, x + minX, y + minY)) points.push(x + minX, y + minY);
  const step = leaf.length * STEP_SHARE;
  const veins = growVeins({
    rootX: leaf.stalk[0],
    rootY: leaf.stalk[1],
    points,
    step,
    kill: Math.max(step, (leaf.length * killPercent) / 100),
  });
  return { ...leaf, veins };
}
