// L-system plants. No imports: copy this file as it is.

/** A point or direction in 3D: x to the right, y up, z towards the viewer. */
export type Vec3 = [x: number, y: number, z: number];

/** One straight piece of stem: a tapered cylinder from `from` to `to`. */
export interface StemPiece {
  from: Vec3;
  to: Vec3;
  radiusFrom: number;
  radiusTo: number;
  /** How many branchings deep it is (0 = trunk). */
  depth: number;
}

/**
 * Where a leaf hangs: its stalk sits at `position`, it points along `heading`, and `up` is the
 * side its face shows. Left = up × heading. Enough for one instanced leaf mesh per mount.
 */
export interface LeafMount {
  position: Vec3;
  heading: Vec3;
  up: Vec3;
  size: number;
}

export interface Plant {
  stems: StemPiece[];
  leaves: LeafMount[];
}

/**
 * A bracketed L-system with turtle symbols:
 * F draw a step forward · + − turn left/right · & ^ pitch down/up · / \ roll (golden angle) ·
 * [ start a side branch · ] end it · L hang a leaf. Other letters only grow (rules) and draw nothing.
 */
export interface PlantGrammar {
  axiom: string;
  /** What each symbol becomes in the next generation; a list means: pick one at random. */
  rules: Record<string, string | string[]>;
  /** Radius of the first step, as a fraction of its length. */
  trunkRadius: number;
  /** Each step ends this much thinner than it starts. */
  stepTaper: number;
  /** A side branch starts this much thinner than its parent at that point. */
  branchTaper: number;
  /** The steps of a side branch are this much shorter than its parent's. */
  branchShrink: number;
  /** How much each step bends towards the ground (0 = not at all). */
  droop: number;
  /** Leaf length, as a fraction of the step length where it hangs. */
  leafSize: number;
}

/** A bush: five stems from the ground, each forking two to four ways. */
export const BUSH_GRAMMAR: PlantGrammar = {
  axiom: "[&A]/[&A]/[&A]/[&A]/[&A]",
  rules: {
    A: ["FL[&A]/[&A]/[&A]", "FL[&+A]/[&-A]", "FFL[&A]/[&A]/[&A]/[&A]"],
    L: "",
  },
  trunkRadius: 0.07,
  stepTaper: 0.96,
  branchTaper: 0.72,
  branchShrink: 0.86,
  droop: 0.05,
  leafSize: 0.6,
};

/** A tree: a trunk that adds a whorl of three branches every year; branches fork sideways. */
export const TREE_GRAMMAR: PlantGrammar = {
  axiom: "FFA",
  rules: {
    A: "F[&&B]/[&&B]/[&&B]/[^L][&L]A",
    B: ["F[+BL]F[-BL]B", "FL[+B][-B]FB", "F[-BL][+B]FLB"],
    L: "",
  },
  trunkRadius: 0.1,
  stepTaper: 0.95,
  branchTaper: 0.6,
  branchShrink: 0.78,
  droop: 0.08,
  leafSize: 0.75,
};

/** Roll between side branches: the golden angle, so they spread around and do not shade each other. */
const ROLL_DEGREES = 137.5;

/** Stops a big generation count from running out of memory. */
const MAX_SYMBOLS = 200_000;

/** Applies the rules `generations` times. Stops early when the text would grow too long. */
export function rewrite(grammar: PlantGrammar, generations: number, random: () => number): string {
  let text = grammar.axiom;
  for (let g = 0; g < generations; g++) {
    const parts: string[] = [];
    let length = 0;
    for (const symbol of text) {
      const rule = grammar.rules[symbol];
      const next =
        rule === undefined
          ? symbol
          : typeof rule === "string"
            ? rule
            : rule[Math.floor(random() * rule.length)];
      parts.push(next);
      length += next.length;
    }
    if (length > MAX_SYMBOLS) break;
    text = parts.join("");
  }
  return text;
}

const add = (a: Vec3, b: Vec3, s: number): Vec3 => [
  a[0] + b[0] * s,
  a[1] + b[1] * s,
  a[2] + b[2] * s,
];
const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const normalize = (v: Vec3): Vec3 => {
  const n = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / n, v[1] / n, v[2] / n];
};

/** Turns the pair (a, b) by `angle` radians in their own plane; both stay unit length. */
function turn(a: Vec3, b: Vec3, angle: number): [Vec3, Vec3] {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  return [
    [a[0] * c + b[0] * s, a[1] * c + b[1] * s, a[2] * c + b[2] * s],
    [b[0] * c - a[0] * s, b[1] * c - a[1] * s, b[2] * c - a[2] * s],
  ];
}

/** The turtle: where it is, which way it faces (heading, left, up), step length, radius, depth. */
interface Turtle {
  position: Vec3;
  heading: Vec3;
  left: Vec3;
  up: Vec3;
  length: number;
  radius: number;
  depth: number;
}

/** Everything a symbol may read or change while the turtle walks. */
interface Walk {
  t: Turtle;
  stack: Turtle[];
  plant: Plant;
  grammar: PlantGrammar;
  /** The turn angle with randomness, in radians, for one turn of `degrees`. */
  angle: (degrees: number) => number;
  turnDegrees: number;
}

/** Bends a little towards the ground, then steps forward and leaves a tapered piece behind. */
function stepForward({ t, plant, grammar }: Walk): void {
  t.heading = normalize(add(t.heading, [0, -1, 0], grammar.droop));
  t.left = normalize(cross(t.up, t.heading));
  t.up = cross(t.heading, t.left);
  const to = add(t.position, t.heading, t.length);
  const radiusTo = t.radius * grammar.stepTaper;
  plant.stems.push({ from: t.position, to, radiusFrom: t.radius, radiusTo, depth: t.depth });
  t.position = to;
  t.radius = radiusTo;
}

/** What each turtle symbol does; symbols not listed only grow. */
const TURTLE: Record<string, (walk: Walk) => void> = {
  F: stepForward,
  "+": (w) => ([w.t.heading, w.t.left] = turn(w.t.heading, w.t.left, w.angle(w.turnDegrees))),
  "-": (w) => ([w.t.heading, w.t.left] = turn(w.t.heading, w.t.left, -w.angle(w.turnDegrees))),
  "&": (w) => ([w.t.heading, w.t.up] = turn(w.t.heading, w.t.up, -w.angle(w.turnDegrees))),
  "^": (w) => ([w.t.heading, w.t.up] = turn(w.t.heading, w.t.up, w.angle(w.turnDegrees))),
  "/": (w) => ([w.t.left, w.t.up] = turn(w.t.left, w.t.up, w.angle(ROLL_DEGREES))),
  "\\": (w) => ([w.t.left, w.t.up] = turn(w.t.left, w.t.up, -w.angle(ROLL_DEGREES))),
  "[": ({ t, stack, grammar }) => {
    stack.push({ ...t });
    t.length *= grammar.branchShrink;
    t.radius *= grammar.branchTaper;
    t.depth += 1;
  },
  "]": ({ t, stack }) => Object.assign(t, stack.pop() ?? t),
  L: ({ t, plant, grammar }) =>
    plant.leaves.push({
      position: t.position,
      heading: t.heading,
      up: t.up,
      size: t.length * grammar.leafSize,
    }),
};

export interface InterpretOptions {
  text: string;
  grammar: PlantGrammar;
  /** Angle of + − & ^, in degrees (before randomness). */
  turnDegrees: number;
  random: () => number;
}

/** Walks the turtle through `text` and records every stem piece and leaf, in units of the first step. */
export function interpret({ text, grammar, turnDegrees, random }: InterpretOptions): Plant {
  const walk: Walk = {
    t: {
      position: [0, 0, 0],
      heading: [0, 1, 0],
      left: [-1, 0, 0],
      up: [0, 0, 1],
      length: 1,
      radius: grammar.trunkRadius,
      depth: 0,
    },
    stack: [],
    plant: { stems: [], leaves: [] },
    grammar,
    angle: (degrees) => (degrees * Math.PI * (0.8 + 0.4 * random())) / 180,
    turnDegrees,
  };
  for (const symbol of text) TURTLE[symbol]?.(walk);
  return walk.plant;
}

/** Scales the plant so it fits `width` × `height` with the base of the trunk at the origin. */
export function fitPlant({ stems, leaves }: Plant, width: number, height: number): Plant {
  let top = 0;
  let bottom = 0;
  let side = 0;
  const reach = (p: Vec3, margin: number): void => {
    top = Math.max(top, p[1] + margin);
    bottom = Math.min(bottom, p[1] - margin);
    side = Math.max(side, Math.abs(p[0]) + margin);
  };
  for (const s of stems) reach(s.to, s.radiusTo);
  for (const l of leaves) reach(l.position, l.size);
  const scale = Math.min(height / (top - bottom || 1), width / 2 / (side || 1));
  const scaled = (p: Vec3): Vec3 => [p[0] * scale, p[1] * scale, p[2] * scale];
  return {
    stems: stems.map((s) => ({
      ...s,
      from: scaled(s.from),
      to: scaled(s.to),
      radiusFrom: s.radiusFrom * scale,
      radiusTo: s.radiusTo * scale,
    })),
    leaves: leaves.map((l) => ({ ...l, position: scaled(l.position), size: l.size * scale })),
  };
}

export interface PlantOptions {
  grammar: PlantGrammar;
  /** The plant is scaled to fit this box; y is up and the trunk starts at (0, 0, 0). */
  width: number;
  height: number;
  /** Angle of + − & ^, in degrees (before randomness). */
  turnDegrees: number;
  /** How many times the rules are applied. */
  generations: number;
  random: () => number;
}

/**
 * L-system plant: rewrite the axiom `generations` times, then walk a 3D turtle through the text.
 * Each step tapers, each side branch starts thinner and shorter, and each L records a leaf mount.
 */
export function growPlant({
  grammar,
  width,
  height,
  turnDegrees,
  generations,
  random,
}: PlantOptions): Plant {
  const text = rewrite(grammar, generations, random);
  return fitPlant(interpret({ text, grammar, turnDegrees, random }), width, height);
}
