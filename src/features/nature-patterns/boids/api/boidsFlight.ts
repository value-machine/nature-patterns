import { sortIntoCells } from "@/features/nature-patterns/cell-buckets/api/cellBuckets";

/** A flock in the air, in metres and seconds: x to the right, y up, z away from the viewer. */
export interface Flock {
  count: number;
  /** [x0, y0, z0, x1, …]: where each bird is, around the middle of the sky. */
  position: Float32Array;
  /** Metres per second, same layout. */
  velocity: Float32Array;
  /** Smoothed sideways acceleration, same layout: a bird leans its wings into its turn. */
  lean: Float32Array;
  /** What each bird last wanted from its neighbours (metres per second²), same layout. */
  urge: Float32Array;
  /** Which third of the birds looks around in this step. */
  turn: number;
  /** Seconds flown. */
  time: number;
}

export interface FlightRules {
  /** Metres a bird keeps free around itself. */
  spacing: number;
  /** 0…1: how hard the flock is pulled about; 0 circles calmly. */
  unrest: number;
}

/** How far a bird sees its neighbours, in spacings. */
const SIGHT = 1.8;
/** Starlings cruise at about this speed, metres per second. */
const CRUISE = 10;
/** Hardest turn a bird can make, metres per second². */
const MAX_TURN = 26;
/** Strength of the three rules. */
const SEPARATION = 34;
const ALIGNMENT = 3.2;
const COHESION = 5;
/** Longest time one step may cover; a longer pause is skipped, not caught up. */
const MAX_STEP = 1 / 30;
/** Steps between two looks around of the same bird. */
const LOOK_EVERY = 3;

/** The length that fits this many birds: every distance of the flight path grows with it. */
export function flockSize(count: number): number {
  return Math.cbrt(count);
}

/** The velocity of a bird flying that way at cruising speed. */
function atCruise(x: number, y: number, z: number): [number, number, number] {
  const speed = CRUISE / length(x, y, z);
  return [x * speed, y * speed, z * speed];
}

/** Birds in a bent band, all flying along it: a flock that is already turning. */
export function gatherFlock(count: number, spacing: number, random: () => number): Flock {
  const position = new Float32Array(count * 3);
  const velocity = new Float32Array(count * 3);
  const size = flockSize(count) * spacing;
  for (let i = 0; i < count * 3; i += 3) {
    const along = random() * 2 - 1;
    const around = random() * Math.PI * 2;
    const out = Math.sqrt(random()) * (0.42 - 0.2 * along * along);
    position[i] = (along + Math.cos(around) * out * 0.3) * size;
    position[i + 1] = (0.35 - 0.7 * along * along + Math.sin(around) * out) * size;
    position[i + 2] = (0.5 * Math.sin(along * 2.5) + Math.cos(around) * out) * size;
    // Along the band: how its middle line changes with `along`.
    velocity.set(atCruise(1, -1.4 * along, 1.25 * Math.cos(along * 2.5)), i);
  }
  const lean = new Float32Array(count * 3);
  const urge = new Float32Array(count * 3);
  return { count, position, velocity, lean, urge, turn: 0, time: 0 };
}

/**
 * Moves the whole flock `seconds` further, in place. Each bird keeps its distance (separation),
 * copies its neighbours' heading (alignment) and stays with them (cohesion); on top of that all
 * of them circle one place, through air that turns slowly.
 *
 * A bird looks at its neighbours every third step and keeps to what it saw in between, about as
 * fast as a starling reacts. A third of the flock looks per step, so every step costs the same.
 */
export function flyFlock(flock: Flock, rules: FlightRules, seconds: number): void {
  const step = Math.min(seconds, MAX_STEP);
  flock.time += step;
  flock.turn = (flock.turn + 1) % LOOK_EVERY;
  const air = sortAir(flock, rules.spacing * SIGHT);
  for (let i = flock.turn; i < flock.count; i += LOOK_EVERY) lookAround(flock, air, i);
  const push = new Float32Array(3);
  for (let i = 0; i < flock.count; i++) {
    for (let k = 0; k < 3; k++) push[k] = flock.urge[i * 3 + k];
    addPlace(push, placeOf(flock, i, rules.spacing), rules.unrest);
    moveBird(flock, i, { push, step });
  }
}

/** The box of air around the flock in cells one sight wide, with the birds copied in cell order. */
interface SortedAir {
  cell: number;
  low: number[];
  columns: number;
  rows: number;
  layers: number;
  start: Int32Array;
  /** Position and velocity of each bird, in cell order: x, y, z, vx, vy, vz. */
  birds: Float32Array;
}

/** The lowest and highest x, y and z of the flock. */
function airBox({ count, position }: Flock): { low: number[]; high: number[] } {
  const low = [Infinity, Infinity, Infinity];
  const high = [-Infinity, -Infinity, -Infinity];
  for (let k = 0; k < 3; k++) {
    for (let i = k; i < count * 3; i += 3) {
      if (position[i] < low[k]) low[k] = position[i];
      if (position[i] > high[k]) high[k] = position[i];
    }
  }
  return { low, high };
}

/** Sorts the birds into cells of size `cell`. */
function sortAir(flock: Flock, cell: number): SortedAir {
  const { count, position } = flock;
  const { low, high } = airBox(flock);
  const [columns, rows, layers] = low.map((edge, k) => Math.floor((high[k] - edge) / cell) + 1);
  const cellOf = new Int32Array(count);
  for (let i = 0; i < count; i++) {
    const c = Math.floor((position[i * 3] - low[0]) / cell);
    const r = Math.floor((position[i * 3 + 1] - low[1]) / cell);
    const l = Math.floor((position[i * 3 + 2] - low[2]) / cell);
    cellOf[i] = (l * rows + r) * columns + c;
  }
  const { start, items } = sortIntoCells(cellOf, columns * rows * layers);
  return { cell, low, columns, rows, layers, start, birds: copyInOrder(flock, items) };
}

/** Position and velocity of each bird, in the order of `items`. */
function copyInOrder({ position, velocity }: Flock, items: Int32Array): Float32Array {
  const birds = new Float32Array(items.length * 6);
  for (let m = 0; m < items.length; m++) {
    const from = items[m] * 3;
    for (let k = 0; k < 3; k++) {
      birds[m * 6 + k] = position[from + k];
      birds[m * 6 + 3 + k] = velocity[from + k];
    }
  }
  return birds;
}

/** One bird's view: where it is, and sums over the birds it sees. */
interface View {
  place: Float32Array;
  /** Metres a bird keeps free around itself. */
  spacing: number;
  /** Away from birds that are too close, toward all seen, their velocities (3 numbers each), how many. */
  sums: Float64Array;
}

/** Works out what bird `i` wants from the birds it sees (the three rules) and keeps it in `urge`. */
function lookAround(flock: Flock, air: SortedAir, i: number): void {
  const at = i * 3;
  const place = flock.position.subarray(at, at + 3);
  const view: View = { place, spacing: air.cell / SIGHT, sums: new Float64Array(10) };
  addNearbyCells(view, air);
  const { sums } = view;
  const seen = sums[9] || 1;
  for (let k = 0; k < 3; k++) {
    const heading = sums[9] ? sums[6 + k] / seen - flock.velocity[at + k] : 0;
    flock.urge[at + k] =
      SEPARATION * sums[k] + (COHESION * sums[3 + k]) / seen + ALIGNMENT * heading;
  }
}

/** Looks through the cell the bird is in and the 26 around it. */
function addNearbyCells(view: View, air: SortedAir): void {
  const { low, cell, columns, rows, layers, start } = air;
  const [column, row, layer] = low.map((edge, k) => Math.floor((view.place[k] - edge) / cell));
  const left = Math.max(0, column - 1);
  const right = Math.min(columns - 1, column + 1);
  for (let l = Math.max(0, layer - 1); l <= Math.min(layers - 1, layer + 1); l++) {
    for (let r = Math.max(0, row - 1); r <= Math.min(rows - 1, row + 1); r++) {
      const line = (l * rows + r) * columns;
      // Cells side by side in a row are side by side in memory: one run over three cells.
      const end = start[line + right + 1] * 6;
      for (let b = start[line + left] * 6; b < end; b += 6) addBird(view, air.birds, b);
    }
  }
}

/**
 * Adds the bird stored at `b` to the sums, if it is close enough to be seen. The innermost work of
 * a step: written out per axis because a loop over the axes made the whole step a quarter slower.
 */
function addBird({ place, spacing, sums }: View, birds: Float32Array, b: number): void {
  const x = birds[b] - place[0];
  const y = birds[b + 1] - place[1];
  const z = birds[b + 2] - place[2];
  const d2 = x * x + y * y + z * z;
  // Zero apart: the bird itself.
  if (d2 >= spacing * spacing * SIGHT * SIGHT || d2 === 0) return;
  const push = d2 < spacing * spacing ? spacing / Math.sqrt(d2) - 1 : 0;
  sums[0] -= x * push;
  sums[3] += x;
  sums[6] += birds[b + 3];
  sums[1] -= y * push;
  sums[4] += y;
  sums[7] += birds[b + 4];
  sums[2] -= z * push;
  sums[5] += z;
  sums[8] += birds[b + 5];
  sums[9]++;
}

/** Where a bird is, in flock sizes, and when. */
interface Place {
  x: number;
  y: number;
  z: number;
  time: number;
}

function placeOf({ position, count, time }: Flock, i: number, spacing: number): Place {
  const size = flockSize(count) * spacing;
  return {
    x: position[i * 3] / size,
    y: position[i * 3 + 1] / size,
    z: position[i * 3 + 2] / size,
    time,
  };
}

/**
 * Keeps the flock over one place (their roost), which wanders, and lets the air turn slowly
 * around it: parts of the flock are carried different ways, so it stretches and folds.
 */
function addPlace(push: Float32Array, { x, y, z, time }: Place, unrest: number): void {
  const home = 12 + 8 * (x * x + y * y + z * z);
  push[0] += (0.35 * Math.sin(time * 0.43) - x) * home;
  push[1] += (0.12 * Math.sin(time * 0.61 + 1) - y) * home * 1.8;
  push[2] += (0.3 * Math.cos(time * 0.37) - z) * home;
  const air = unrest * (4 + 10 * unrest);
  push[0] += air * Math.sin(2.6 * y + 1.7 * z + time * 0.7);
  push[1] += air * 0.7 * Math.sin(2.2 * x - 1.3 * z + time * 0.9);
  push[2] += air * Math.sin(1.9 * x + 2.4 * y - time * 0.6);
}

/** `Math.hypot` guards against overflow and is many times slower. */
function length(x: number, y: number, z: number): number {
  return Math.sqrt(x * x + y * y + z * z);
}

/** Turns and moves one bird: it cannot turn harder than its wings allow, and keeps its speed. */
function moveBird(
  flock: Flock,
  i: number,
  { push, step }: { push: Float32Array; step: number }
): void {
  const { position, velocity, lean } = flock;
  const at = i * 3;
  const speed = length(velocity[at], velocity[at + 1], velocity[at + 2]) || 1;
  const strength = length(push[0], push[1], push[2]);
  const limit = strength > MAX_TURN ? MAX_TURN / strength : 1;
  const thrust = (2 * (CRUISE - speed)) / speed;
  const blend = Math.min(1, step * 6);
  for (let k = 0; k < 3; k++) {
    const turn = push[k] * limit;
    velocity[at + k] += (turn + velocity[at + k] * thrust) * step;
    position[at + k] += velocity[at + k] * step;
    lean[at + k] += (turn - lean[at + k]) * blend;
  }
}

export interface FlockOptions extends FlightRules {
  count: number;
  random: () => number;
}

/** Steps flown before the first picture, so the start band has become a flock. */
const FIRST_STEPS = 45;

/** A flock in full flight, ready to be drawn and flown on with `flyFlock`. */
export function createFlock({ count, spacing, unrest, random }: FlockOptions): Flock {
  const flock = gatherFlock(count, spacing, random);
  for (let i = 0; i < FIRST_STEPS; i++) flyFlock(flock, { spacing, unrest }, MAX_STEP);
  return flock;
}

/** As many birds as an area of `width` × `height` pixels can show: a small one needs fewer. */
export function birdsForArea(width: number, height: number): number {
  return Math.round(Math.min(5000, Math.max(1000, 6 * Math.sqrt(width * height))));
}
