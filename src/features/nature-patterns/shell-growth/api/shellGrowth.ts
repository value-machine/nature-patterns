// Sea shell: a logarithmic coil (Raup) with pigment laid down along its growing lip by a line of
// cells that switch each other on and off (Meinhardt). No imports: copy this file as it is.

/** A grown shell: its pigment record, where it lies on the picture, and the finished picture. */
export interface SeaShell {
  width: number;
  height: number;
  /** Pigment 0–1, `rows` × `cells`: row 0 is the oldest growth line, the last row is the lip. */
  pigment: Float32Array;
  rows: number;
  cells: number;
  /** How many times wider the coil gets per full turn. */
  expansion: number;
  /** Full turns of coil that were grown; further in, the shell is plain. */
  turns: number;
  /** Centre of the coil and the distance from it to the outer end of the lip, in pixels. */
  cx: number;
  cy: number;
  lipRadius: number;
  /** The painted shell, RGBA, `width` × `height`: for `ImageData` or a data texture. */
  pixels: Uint8ClampedArray;
}

/** What `growShell` needs: the picture size, the two sliders and a random source. */
export interface ShellOptions {
  width: number;
  height: number;
  /** Times wider per full turn. */
  expansion: number;
  /** Pigment stripes per full turn, about. */
  stripesPerTurn: number;
  random: () => number;
}

/** What `growPigment` needs. */
export interface PigmentOptions {
  /** Growth lines to record. */
  rows: number;
  /** Pigment cells along the lip. */
  cells: number;
  /** Time steps between two growth lines (need not be whole). */
  stepsPerRow: number;
  random: () => number;
}

/** A pixel and where it lies on the coil; `locateOnCoil` reads x, y and fills in the rest. */
export interface CoilSpot {
  x: number;
  y: number;
  /** Turns back from the lip, measured along the coil and along the growth lines. */
  along: number;
  /** Place across the whorl: 0 = inner seam, 1 = outer rim. */
  across: number;
  /** Distance to the shell's outline in pixels; negative outside. */
  inside: number;
  /** Width of the whorl here, in pixels. */
  whorlWidth: number;
}

/** Growth lines recorded per full turn. */
export const ROWS_PER_TURN = 180;
/** Pigment cells across the whorl, from seam to rim. */
export const CELLS_ACROSS = 72;
/** Direction of the lip from the centre, in radians (y points down). */
export const LIP_ANGLE = 0.5;
/** Time steps from one pigment pulse to the next with the rates below (counted; a test recounts). */
export const STEPS_PER_PULSE = 110;

const TAU = Math.PI * 2;
/** How far the rim end of a growth line trails behind its seam end, in turns. */
const LIP_SWEEP = 0.07;
/** Decay of the activator (μ) and the inhibitor (ν) per step: the slower inhibitor makes pulses. */
const ACTIVATOR_DECAY = 0.08;
const INHIBITOR_DECAY = 0.03;
/** Spread of the activator to its neighbours (D), base production (ρ₀), saturation (κ). */
const ACTIVATOR_SPREAD = 0.08;
const BASE_PRODUCTION = 0.05;
const SATURATION = 0.2;
/** How much faster the cells at the rim run than those at the seam: makes stripes lean and fork. */
const RIM_HASTE = 0.14;

/**
 * Pigment along the lip over time. Each cell holds an activator `a` (makes pigment, and more of
 * itself) and an inhibitor `b` (made by `a`, lasts longer, holds `a` down):
 *   a += ρ·(a²/(1 + κa²) + ρ₀)/b − μa + D·(left + right − 2a)
 *   b += ρ·a²/(1 + κa²) − νb
 * with ρ = μ, and every rate of a cell times its own pace. Every `stepsPerRow` steps the line of
 * `a` is stored as one growth line. Returns rows × cells, scaled to 0–1.
 */
export function growPigment({ rows, cells, stepsPerRow, random }: PigmentOptions): Float32Array {
  const pigment = new Float32Array(rows * cells);
  // Cells near the rim live faster than cells near the seam, and each a few percent its own way.
  const pace = Float32Array.from(
    { length: cells },
    (_, i) => (1 + RIM_HASTE * (i / Math.max(1, cells - 1))) * (0.97 + 0.06 * random())
  );
  let a = Float32Array.from({ length: cells }, () => 0.5 + 0.5 * random());
  let next = new Float32Array(cells);
  const b = new Float32Array(cells).fill(1);
  for (let row = 0, clock = 0; row < rows; ) {
    stepPigmentCells({ a, next, b, pace });
    [a, next] = [next, a];
    for (clock++; clock >= stepsPerRow && row < rows; clock -= stepsPerRow, row++) {
      pigment.set(a, row * cells);
    }
  }
  const highest = pigment.reduce((m, v) => Math.max(m, v), 1e-6);
  return pigment.map((v) => v / highest);
}

/** One time step of every cell: reads `a`, writes the new activator to `next` and updates `b`. */
function stepPigmentCells(cells: Record<"a" | "next" | "b" | "pace", Float32Array>): void {
  const { a, next, b, pace } = cells;
  const last = a.length - 1;
  for (let i = 0; i <= last; i++) {
    const neighbours = a[i > 0 ? i - 1 : i] + a[i < last ? i + 1 : i];
    const grown = (a[i] * a[i]) / (1 + SATURATION * a[i] * a[i]);
    next[i] =
      a[i] +
      pace[i] * ACTIVATOR_DECAY * ((grown + BASE_PRODUCTION) / b[i] - a[i]) +
      ACTIVATOR_SPREAD * (neighbours - 2 * a[i]);
    b[i] += pace[i] * (ACTIVATOR_DECAY * grown - INHIBITOR_DECAY * b[i]);
  }
}

/** Full turns to grow so the innermost one is about a fortieth of the lip: 3 to 8. */
export function coilTurns(expansion: number): number {
  return Math.min(8, Math.max(3, Math.ceil(Math.log(40) / Math.log(expansion))));
}

/** Outer radius of the coil `turnsBack` full turns before the lip: r = R·W^(−turns). */
export function coilRadius(lipRadius: number, expansion: number, turnsBack: number): number {
  return lipRadius * Math.pow(expansion, -turnsBack);
}

/** Centre and lip radius that make the outermost whorl fill `width` × `height` with a margin. */
export function fitCoil(
  width: number,
  height: number,
  expansion: number
): { cx: number; cy: number; lipRadius: number } {
  let [x0, x1, y0, y1] = [0, 0, 0, 0];
  for (let i = 0; i <= 360; i++) {
    const r = coilRadius(1, expansion, i / 360);
    const angle = LIP_ANGLE - (i / 360) * TAU;
    x0 = Math.min(x0, r * Math.cos(angle));
    x1 = Math.max(x1, r * Math.cos(angle));
    y0 = Math.min(y0, r * Math.sin(angle));
    y1 = Math.max(y1, r * Math.sin(angle));
  }
  const lipRadius = 0.86 * Math.min(width / (x1 - x0), height / (y1 - y0));
  return {
    cx: width / 2 - ((x0 + x1) / 2) * lipRadius,
    cy: height / 2 - ((y0 + y1) / 2) * lipRadius,
    lipRadius,
  };
}

/** 0 at `edge0`, 1 at `edge1`, a soft S in between (the edges may run downwards). */
function smooth(edge0: number, edge1: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/** Finds where the pixel (spot.x, spot.y) lies on the coil and fills in the rest of `spot`. */
export function locateOnCoil(shell: SeaShell, spot: CoilSpot): void {
  const dx = spot.x - shell.cx;
  const dy = spot.y - shell.cy;
  const radius = Math.max(Math.sqrt(dx * dx + dy * dy), 1e-4);
  // Turns back from the lip of this direction's outermost whorl, 0 ≤ back < 1.
  let back = (LIP_ANGLE - Math.atan2(dy, dx)) / TAU;
  back -= Math.floor(back);
  const logW = Math.log(shell.expansion);
  const rim = shell.lipRadius * Math.exp(-back * logW);
  // Whole whorls between the pixel and the outermost rim.
  const whorl = Math.max(0, Math.floor(Math.log(rim / radius) / logW));
  const outer = rim * Math.exp(-whorl * logW);
  const inner = outer / shell.expansion;
  const across = Math.min(1, Math.max(0, (radius - inner) / (outer - inner)));
  // Growth lines sweep back towards the rim, and the lip is the newest of them.
  spot.along = back + whorl - LIP_SWEEP * across * across;
  spot.across = across;
  spot.inside = Math.min(rim - radius, whorl === 0 ? spot.along * TAU * radius : 1e9);
  spot.whorlWidth = outer - inner;
}

/** Pigment at a place on the coil, smoothed between growth lines and cells. */
export function pigmentAt(shell: SeaShell, along: number, across: number): number {
  const { pigment, rows, cells } = shell;
  const r = Math.min(rows - 1.001, Math.max(0, rows - 1 - along * ROWS_PER_TURN));
  const c = Math.min(cells - 1.001, Math.max(0, across * (cells - 1)));
  const r0 = Math.floor(r);
  const c0 = Math.floor(c);
  const fr = r - r0;
  const fc = c - c0;
  const q = r0 * cells + c0;
  return (
    (pigment[q] * (1 - fc) + pigment[q + 1] * fc) * (1 - fr) +
    (pigment[q + cells] * (1 - fc) + pigment[q + cells + 1] * fc) * fr
  );
}

const GROUND = [22, 27, 33];
const CREAM = [243, 232, 208];
const BROWN = [128, 62, 28];
/** Light from the upper left, a little towards the eye. */
const LIGHT = [-0.46, -0.58, 0.67];

/**
 * Brightness of the whorl at `spot`, seen as a rounded tube: the surface leans inward at the
 * seam, faces the eye in the middle and leans outward at the rim. Writes [0] the light and
 * [1] the gloss on top of it.
 */
function lightWhorl(shell: SeaShell, spot: CoilSpot, out: Float64Array): void {
  const dx = spot.x - shell.cx;
  const dy = spot.y - shell.cy;
  const away = Math.max(Math.sqrt(dx * dx + dy * dy), 1e-4);
  // The widest point sits a little towards the seam (1.2 − 0.2·across skews it).
  const lean = -Math.cos(Math.PI * spot.across * (1.2 - 0.2 * spot.across));
  const up = Math.sqrt(Math.max(0, 1 - lean * lean));
  const lit = Math.max(0, (lean * (dx * LIGHT[0] + dy * LIGHT[1])) / away + up * LIGHT[2]);
  // The seam lies in the shade of the older whorl over it; the shade is one pixel wide at least.
  const seam = smooth(0, 0.16 + 1.5 / spot.whorlWidth, spot.across);
  const lit8 = (lit * lit) ** 4;
  out[0] = (0.3 + 0.8 * lit) * (0.45 + 0.55 * seam);
  out[1] = 255 * 0.35 * lit8 * lit8 * lit8;
}

/** How brown the shell is at `spot`, 0–1. */
function inkAt(shell: SeaShell, spot: CoilSpot): number {
  // Pigment fades where the whorl is only a few pixels wide (so it never turns to grit),
  // towards the seam, and where the grown coil ends in the middle.
  const fine =
    smooth(3, 9, spot.whorlWidth) * smooth(shell.turns - 0.5, shell.turns - 1, spot.along);
  const band = smooth(0.12, 0.5, pigmentAt(shell, spot.along, spot.across));
  return band * fine * (0.35 + 0.65 * smooth(0, 0.5, spot.across));
}

/** How far the shadow reaches, as a part of the lip radius. */
const SHADOW_REACH = 0.05;

/**
 * How much of the pixel at `spot` the shell covers (0–1). Writes to `ground` how bright the
 * ground beside it is: darker where the shell stands between it and the light.
 */
function coverAt(shell: SeaShell, spot: CoilSpot, ground: CoilSpot): number {
  const reach = shell.lipRadius * SHADOW_REACH;
  const dx = spot.x - shell.cx;
  const dy = spot.y - shell.cy;
  ground.inside = 1;
  // Far outside the coil and its shadow there is only ground.
  if (dx * dx + dy * dy > (shell.lipRadius + 3 * reach) ** 2) return 0;
  locateOnCoil(shell, spot);
  const cover = Math.min(1, Math.max(0, spot.inside + 0.5));
  ground.inside = 0;
  if (cover < 1) {
    // The outline again, from a little up and to the left: where the light is blocked.
    ground.x = spot.x - reach * 0.7;
    ground.y = spot.y - reach;
    locateOnCoil(shell, ground);
    ground.inside = (1 - cover) * (1 - 0.6 * smooth(-reach, reach, ground.inside));
  }
  return cover;
}

/**
 * Paints the shell into `shell.pixels`: the ground with the shell's soft shadow, then the shell,
 * lit as a tube and tinted by its pigment. Every outline is one soft pixel wide.
 */
export function paintShell(shell: SeaShell): void {
  const { width, height, pixels } = shell;
  const spot: CoilSpot = { x: 0, y: 0, along: 0, across: 0, inside: 0, whorlWidth: 1 };
  const ground: CoilSpot = { ...spot };
  const light = new Float64Array(2);
  for (let q = 0; q < width * height * 4; q += 4) {
    spot.x = ((q / 4) % width) + 0.5;
    spot.y = Math.floor(q / 4 / width) + 0.5;
    const cover = coverAt(shell, spot, ground);
    const ink = cover > 0 ? inkAt(shell, spot) : 0;
    if (cover > 0) lightWhorl(shell, spot, light);
    for (let k = 0; k < 3; k++) {
      const body = (CREAM[k] + (BROWN[k] - CREAM[k]) * ink) * light[0] + light[1];
      pixels[q + k] = GROUND[k] * ground.inside + cover * Math.min(255, body);
    }
    pixels[q + 3] = 255;
  }
}

/** Grows the pigment, fits the coil to the picture and paints it. */
export function growShell({
  width,
  height,
  expansion,
  stripesPerTurn,
  random,
}: ShellOptions): SeaShell {
  const turns = coilTurns(expansion);
  const rows = turns * ROWS_PER_TURN;
  const stepsPerRow = (stripesPerTurn * STEPS_PER_PULSE) / ROWS_PER_TURN;
  const shell: SeaShell = {
    width,
    height,
    pigment: growPigment({ rows, cells: CELLS_ACROSS, stepsPerRow, random }),
    rows,
    cells: CELLS_ACROSS,
    expansion,
    turns,
    ...fitCoil(width, height, expansion),
    pixels: new Uint8ClampedArray(width * height * 4),
  };
  paintShell(shell);
  return shell;
}
