// Leaf outlines from a sum of waves (Fourier leaf). No imports: copy this file as it is.

/** The numbers that make one leaf. Angles are measured from the tip, round the middle of the blade. */
export interface LeafShape {
  /** Waves of the lobe term once round the leaf: 1 = no lobes, 5 = maple, more = finer lobes. Odd, so the tip gets a lobe and the stalk a notch. */
  lobes: number;
  /** Height of the lobe wave, 0 to 0.6 of the radius. */
  lobeDepth: number;
  /** 0 = round lobes (oak), 1 = pointed lobes (maple): adds the 3rd and 5th overtone of the lobe wave. */
  lobeSharpness: number;
  /** Width of the blade divided by its length. */
  widthRatio: number;
  /** How far the tip is drawn out to a point. */
  tip: number;
  /** Depth of the dent where the stalk joins (0 = rounded base, 0.3 = heart). */
  heart: number;
  /** Wave 1: above 0 the blade is widest towards the tip, below 0 towards the stalk. */
  egg: number;
  /** Wave 2, a quarter turn out of step, so the two halves are not mirror images. */
  lean: number;
  /** Waves of the saw edge once round the leaf: half as many teeth on each side (0 = smooth edge). */
  teeth: number;
  /** Height of one tooth, as a share of the radius. */
  toothDepth: number;
  /** Curve of the midrib: sideways shift at the tip, as a share of the length. */
  bend: number;
}

/** One leaf on the ground. `outline`, `midrib` and `veins` are in leaf units: tip towards +x, longest reach 1. */
export interface PlacedLeaf {
  /** Middle of the blade, in pixels. */
  x: number;
  y: number;
  /** Direction the tip points, in radians. */
  turn: number;
  /** Pixels per leaf unit. */
  size: number;
  /** 0 to 1, for the colour: how far the leaf has turned from green to red. */
  tint: number;
  /** The edge as x, y, x, y, … once round. */
  outline: number[];
  /** The middle vein as x, y, x, y, … from the stalk end to the tip. */
  midrib: number[];
  /** Side veins, four numbers each: x1, y1 on the midrib, x2, y2 near the edge. */
  veins: number[];
}

/** A wave with its peak at 0: a cosine, sharpened towards a triangle by two overtones. */
function lobeWave(x: number, sharpness: number): number {
  return (
    (Math.cos(x) + (sharpness * Math.cos(3 * x)) / 9 + (sharpness * Math.cos(5 * x)) / 25) /
    (1 + sharpness / 9 + sharpness / 25)
  );
}

/**
 * Distance from the middle of the blade to its edge at `angle` (radians, 0 = tip), before the
 * blade is made narrower and bent:
 *   radius(θ) = base(θ) · (1 + Σ aₖ · cos(k·θ + φₖ))
 * `base` is a circle with the tip drawn out and the stalk end dented. The waves: k = 1 and 2 for
 * the overall shape, k = `lobes` for the lobes, k = `teeth` for the saw edge. Their heights add up
 * to less than 1, so the radius never reaches zero and the edge can never cross itself.
 */
export function leafRadius(shape: LeafShape, angle: number): number {
  const fromTip = Math.abs(angle);
  const base =
    (1 + shape.tip * (1 - Math.abs(Math.sin(angle / 2))) ** 3) *
    (1 - shape.heart * Math.exp(-(((Math.PI - fromTip) / 0.4) ** 2)));
  const saw = (Math.sin(shape.teeth * fromTip) + Math.sin(2 * shape.teeth * fromTip) / 2) / 1.3;
  return (
    base *
    (1 +
      shape.egg * Math.cos(angle) +
      shape.lean * Math.sin(2 * angle) +
      shape.lobeDepth * lobeWave(shape.lobes * angle, shape.lobeSharpness) +
      shape.toothDepth * saw)
  );
}

/** A point of the edge before scaling: the radius, made narrower by `widthRatio`, then bent. */
function edgePoint(shape: LeafShape, angle: number): [x: number, y: number] {
  const r = leafRadius(shape, angle);
  const x = r * Math.cos(angle);
  return [x, shape.widthRatio * r * Math.sin(angle) + shape.bend * x * x];
}

/** The edge before scaling as x, y, x, y, … and how far it reaches from the middle. */
function traceEdge(shape: LeafShape, points: number): { edge: number[]; reach: number } {
  const edge: number[] = [];
  let reach = 0;
  for (let i = 0; i < points; i++) {
    const [x, y] = edgePoint(shape, (i / points) * 2 * Math.PI - Math.PI);
    edge.push(x, y);
    reach = Math.max(reach, Math.hypot(x, y));
  }
  return { edge, reach };
}

/** The edge of a leaf as x, y, x, y, … (`points` pairs), scaled so its farthest point is at distance 1. */
export function leafOutline(shape: LeafShape, points: number): number[] {
  const { edge, reach } = traceEdge(shape, points);
  return edge.map((v) => v / reach);
}

/** Whether the straight line between two points of the flat (unbent) blade stays inside its edge. */
function staysInside(shape: LeafShape, from: [number, number], to: [number, number]): boolean {
  for (let i = 1; i < 40; i++) {
    const x = from[0] + ((to[0] - from[0]) * i) / 40;
    const y = (from[1] + ((to[1] - from[1]) * i) / 40) / shape.widthRatio;
    if (Math.hypot(x, y) > leafRadius(shape, Math.atan2(y, x)) * 0.94) return false;
  }
  return true;
}

/**
 * Where on the midrib (x) a side vein to `target` starts. It tries to leave behind its target, as
 * veins do, but not before the stalk end; if that line would cross a notch between two lobes, the
 * start moves towards the middle of the blade, from where every edge point can be reached.
 */
function veinStart(shape: LeafShape, target: [number, number], stalkEnd: number): number {
  const behind = Math.max(stalkEnd, Math.min(target[0], target[0] - Math.abs(target[1]) * 0.9));
  for (let i = 0; i < 8; i++) {
    const start = behind * (1 - i / 8);
    if (staysInside(shape, [start, 0], target)) return start;
  }
  return 0;
}

/**
 * The middle vein and straight side veins, in the same units as `leafOutline(shape, points)`.
 * A side vein runs to each lobe tip (to evenly spread edge points when there are fewer than five
 * lobes) and stays inside the blade: on a wide leaf the veins fan out from the stalk (maple), on a
 * long one they leave the midrib in pairs (oak).
 */
export function leafVeins(shape: LeafShape, points: number): { midrib: number[]; veins: number[] } {
  const { reach } = traceEdge(shape, points);
  const stalkEnd = -leafRadius(shape, Math.PI);
  const tipEnd = leafRadius(shape, 0) * 0.96;
  const bent = (x: number, y: number): [number, number] => [
    x / reach,
    (y + shape.bend * x * x) / reach,
  ];
  const midrib = Array.from({ length: 13 }, (_, i) =>
    bent(stalkEnd + ((tipEnd - stalkEnd) * i) / 12, 0)
  ).flat();
  const targets = shape.lobes >= 5 ? shape.lobes : 9;
  const veins: number[] = [];
  // Both sides in turn: 1, −1, 2, −2, …
  for (let n = 2; n <= targets; n++) {
    const angle = ((n % 2 ? -1 : 1) * Math.floor(n / 2) * 2 * Math.PI) / targets;
    const r = leafRadius(shape, angle) * 0.86;
    const target: [number, number] = [r * Math.cos(angle), shape.widthRatio * r * Math.sin(angle)];
    veins.push(...bent(veinStart(shape, target, stalkEnd), 0), ...bent(target[0], target[1]));
  }
  return { midrib, veins };
}

/**
 * The shape of one leaf of a kind: lobe count and depth are given (the sliders), the rest is
 * drawn at random, so no two leaves are the same. `random` returns numbers in [0, 1).
 */
export function randomLeafShape(lobes: number, lobeDepth: number, random: () => number): LeafShape {
  const toothed = random() < 0.6;
  // Deep lobes need room at the sides: a lobed blade is wider and its tip less drawn out.
  const lobed = lobes > 1 ? Math.min(1, lobeDepth / 0.4) : 0;
  const width = 0.42 + 0.45 * random();
  return {
    lobes,
    lobeDepth: lobeDepth * (0.85 + 0.15 * random()),
    lobeSharpness: random(),
    widthRatio: width + (0.95 - width) * 0.75 * lobed,
    tip: (0.15 + 0.5 * random()) * (1 - 0.75 * lobed),
    heart: random() < 0.35 ? 0.1 + 0.2 * random() : 0,
    egg: -0.1 + 0.2 * random(),
    lean: -0.04 + 0.08 * random(),
    teeth: toothed ? 20 + Math.floor(21 * random()) : 0,
    toothDepth: toothed ? 0.012 + 0.02 * random() : 0,
    bend: (-0.16 + 0.32 * random()) * (1 - 0.5 * lobed),
  };
}

/** Points on the edge of each leaf: four per wave for the fastest one (40 teeth, first overtone). */
const OUTLINE_POINTS = 360;

/** Leaves in one scatter. */
const LEAF_COUNT = 30;

/**
 * A scatter of varied leaves over `width` × `height` pixels. Each leaf lands on the best of
 * ten random spots: the one farthest from the leaves already there, so they spread without a grid.
 */
export function scatterLeaves({
  width,
  height,
  lobes,
  lobeDepth,
  random,
}: {
  width: number;
  height: number;
  lobes: number;
  lobeDepth: number;
  random: () => number;
}): PlacedLeaf[] {
  const cell = Math.sqrt((width * height) / LEAF_COUNT);
  const leaves: PlacedLeaf[] = [];
  for (let i = 0; i < LEAF_COUNT; i++) {
    let x = 0;
    let y = 0;
    let room = -1;
    for (let attempt = 0; attempt < 10; attempt++) {
      const cx = random() * width;
      const cy = random() * height;
      let nearest = Infinity;
      for (const other of leaves)
        nearest = Math.min(nearest, Math.hypot(other.x - cx, other.y - cy));
      if (nearest > room) [x, y, room] = [cx, cy, nearest];
    }
    const shape = randomLeafShape(lobes, lobeDepth, random);
    leaves.push({
      x,
      y,
      turn: random() * 2 * Math.PI,
      size: cell * (0.5 + 0.22 * random()),
      tint: random(),
      outline: leafOutline(shape, OUTLINE_POINTS),
      ...leafVeins(shape, OUTLINE_POINTS),
    });
  }
  return leaves;
}
