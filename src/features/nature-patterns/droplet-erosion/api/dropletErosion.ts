// Droplet hydraulic erosion (after Beyer 2015). No imports: copy this file as it is.
/** One raindrop on its way downhill. Positions are in cells of the height map. */
export interface Droplet {
  x: number;
  y: number;
  /** Direction of the last step (length 1, or 0 before the first step). */
  dx: number;
  dy: number;
  speed: number;
  water: number;
  /** Soil the drop carries. */
  sediment: number;
}

export interface ErosionSettings {
  /** 0 = water turns straight downhill at every step; near 1 = it keeps running the way it ran. */
  inertia: number;
  /** How much soil fast, steep water can carry. */
  capacity: number;
  /** Slope used on flat ground, so slow water still carries a little. */
  minSlope: number;
  /** Share of the free capacity a drop picks up per step. */
  erode: number;
  /** Share of the surplus a drop lays down per step. */
  deposit: number;
  /** Share of its water a drop loses per step. */
  evaporate: number;
  gravity: number;
}

/** Beyer's values, as used in Sebastian Lague's widely copied implementation. */
export const DEFAULT_EROSION: ErosionSettings = {
  inertia: 0.05,
  capacity: 4,
  minSlope: 0.01,
  erode: 0.3,
  deposit: 0.3,
  evaporate: 0.01,
  gravity: 4,
};

/** The cells a drop digs from: offsets around its cell and each one's share (shares add up to 1). */
export interface ErosionBrush {
  /** How many cells the brush reaches from its middle. */
  reach: number;
  dx: Int32Array;
  dy: Int32Array;
  share: Float32Array;
}

/**
 * A round brush that digs most in the middle. Without it (radius 1) every drop cuts a one-cell
 * trench and the land turns spiky.
 */
export function createErosionBrush(radius: number): ErosionBrush {
  const cells: [number, number, number][] = [];
  const reach = Math.ceil(radius);
  let total = 0;
  for (let y = -reach; y <= reach; y++) {
    for (let x = -reach; x <= reach; x++) {
      const weight = radius - Math.hypot(x, y);
      if (weight <= 0) continue;
      cells.push([x, y, weight]);
      total += weight;
    }
  }
  return {
    reach,
    dx: Int32Array.from(cells, (c) => c[0]),
    dy: Int32Array.from(cells, (c) => c[1]),
    share: Float32Array.from(cells, (c) => c[2] / total),
  };
}

/** A square height map: `size` × `size` heights, row by row, about 0 (low) to 1 (high). */
export interface HeightMap {
  size: number;
  heights: Float32Array;
}

/** Height between cells (bilinear). `x` and `y` must be inside [0, size − 1). */
export function heightAt({ heights, size }: HeightMap, x: number, y: number): number {
  const i = Math.floor(x);
  const j = Math.floor(y);
  const u = x - i;
  const v = y - j;
  const k = j * size + i;
  return (
    (heights[k] * (1 - u) + heights[k + 1] * u) * (1 - v) +
    (heights[k + size] * (1 - u) + heights[k + size + 1] * u) * v
  );
}

/** Points the drop downhill from where it stands, keeping `inertia` of its old direction. */
function turnDownhill({ heights, size }: HeightMap, drop: Droplet, inertia: number): boolean {
  const i = Math.floor(drop.x);
  const j = Math.floor(drop.y);
  const u = drop.x - i;
  const v = drop.y - j;
  const k = j * size + i;
  const slopeX =
    (heights[k + 1] - heights[k]) * (1 - v) + (heights[k + size + 1] - heights[k + size]) * v;
  const slopeY =
    (heights[k + size] - heights[k]) * (1 - u) + (heights[k + size + 1] - heights[k + 1]) * u;
  const dx = drop.dx * inertia - slopeX * (1 - inertia);
  const dy = drop.dy * inertia - slopeY * (1 - inertia);
  const length = Math.sqrt(dx * dx + dy * dy);
  if (length < 1e-12) return false;
  drop.dx = dx / length;
  drop.dy = dy / length;
  return true;
}

/** Lays `amount` of the drop's soil on the four cells around it. */
function layDown({ heights, size }: HeightMap, drop: Droplet, amount: number): void {
  const i = Math.floor(drop.x);
  const j = Math.floor(drop.y);
  const u = drop.x - i;
  const v = drop.y - j;
  const k = j * size + i;
  heights[k] += amount * (1 - u) * (1 - v);
  heights[k + 1] += amount * u * (1 - v);
  heights[k + size] += amount * (1 - u) * v;
  heights[k + size + 1] += amount * u * v;
  drop.sediment -= amount;
}

/**
 * Digs soil from under the brush into the drop: `depth` at most, shared out over the brush.
 * Not at the rim of the map: water that runs off the edge would cut a canyon there.
 */
function dig(
  { heights, size }: HeightMap,
  drop: Droplet,
  cut: { depth: number; brush: ErosionBrush }
): void {
  const { reach, dx, dy, share } = cut.brush;
  const i = Math.floor(drop.x);
  const j = Math.floor(drop.y);
  if (i < reach || j < reach || i >= size - reach || j >= size - reach) return;
  const k = j * size + i;
  for (let b = 0; b < share.length; b++) heights[k + dy[b] * size + dx[b]] -= cut.depth * share[b];
  drop.sediment += cut.depth;
}

/** What a drop needs to know to take a step. */
export interface DropletRules {
  settings: ErosionSettings;
  brush: ErosionBrush;
}

/**
 * Moves one drop one cell and lets it dig or lay down soil; changes the map and `drop`.
 * Returns false when the drop is done (it left the map or has nowhere to go).
 */
export function stepDroplet(
  map: HeightMap,
  drop: Droplet,
  { settings, brush }: DropletRules
): boolean {
  const height = heightAt(map, drop.x, drop.y);
  if (!turnDownhill(map, drop, settings.inertia)) return false;
  const x = drop.x + drop.dx;
  const y = drop.y + drop.dy;
  if (Math.min(x, y) < 0 || Math.max(x, y) >= map.size - 1) return false;

  const climb = heightAt(map, x, y) - height;
  const capacity =
    Math.max(-climb, settings.minSlope) * drop.speed * drop.water * settings.capacity;
  if (climb > 0) {
    // Uphill: fill the pit behind.
    layDown(map, drop, Math.min(climb, drop.sediment));
  } else if (drop.sediment > capacity) {
    // Too full: lay down part of the surplus.
    layDown(map, drop, (drop.sediment - capacity) * settings.deposit);
  } else {
    // Room left: dig, but never deeper than the step down, or the drop would dig its own pit.
    dig(map, drop, { depth: Math.min((capacity - drop.sediment) * settings.erode, -climb), brush });
  }
  drop.speed = Math.sqrt(Math.max(0, drop.speed * drop.speed - climb * settings.gravity));
  drop.water *= 1 - settings.evaporate;
  [drop.x, drop.y] = [x, y];
  return true;
}

export interface RainOptions {
  /** How many drops fall. */
  drops: number;
  random: () => number;
  /** Most steps one drop takes. Default 40. */
  maxSteps?: number;
  /** Radius of the digging brush, in cells. Default 2.5. */
  radius?: number;
  /** Any of the erosion settings; the rest keep their defaults. */
  settings?: Partial<ErosionSettings>;
}

/** Lets `drops` raindrops fall on random cells and run downhill; changes the map. */
export function rainOnLand(map: HeightMap, options: RainOptions): void {
  const rules: DropletRules = {
    settings: { ...DEFAULT_EROSION, ...options.settings },
    brush: createErosionBrush(options.radius ?? 2.5),
  };
  const maxSteps = options.maxSteps ?? 40;
  for (let n = 0; n < options.drops; n++) {
    const drop: Droplet = {
      x: options.random() * (map.size - 1.001),
      y: options.random() * (map.size - 1.001),
      dx: 0,
      dy: 0,
      speed: 1,
      water: 1,
      sediment: 0,
    };
    for (let step = 0; step < maxSteps; step++) {
      if (!stepDroplet(map, drop, rules)) break;
    }
  }
}

/** A random slope direction for grid corner (i, j), as an angle. */
function cornerAngle(i: number, j: number): number {
  let n = Math.imul(i, 374761393) + Math.imul(j, 668265263);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) * 1.4629180792671596e-9;
}

/** Smooth random hills and dents (gradient noise, one unit between them), about −0.7 to 0.7. */
function gradientNoise(x: number, y: number): number {
  const i = Math.floor(x);
  const j = Math.floor(y);
  const a = x - i;
  const b = y - j;
  // Each corner is a tilted plane; value noise (a height per corner) would show the grid as creases.
  const tilt = (di: number, dj: number): number => {
    const angle = cornerAngle(i + di, j + dj);
    return Math.cos(angle) * (a - di) + Math.sin(angle) * (b - dj);
  };
  const u = a * a * a * (a * (a * 6 - 15) + 10);
  const v = b * b * b * (b * (b * 6 - 15) + 10);
  return (
    (tilt(0, 0) * (1 - u) + tilt(1, 0) * u) * (1 - v) + (tilt(0, 1) * (1 - u) + tilt(1, 1) * u) * v
  );
}

/** One height of the start land, at a place in noise units. */
function hillHeight(x: number, y: number): number {
  let px = x + 3.7;
  let py = y + 1.3;
  let sum = 0;
  let weight = 1;
  for (let octave = 0; octave < 3; octave++) {
    sum += weight * gradientNoise(px, py);
    // Each layer is twice as fine and turned 37°, so no direction repeats.
    const turned = px * 1.6 + py * 1.2 + 11.5;
    py = py * 1.6 - px * 1.2 + 7.9;
    px = turned;
    weight *= 0.4;
  }
  const h = Math.min(1, Math.max(0, 0.5 + sum * 0.62));
  return h * h * (1.6 - 0.6 * h);
}

/**
 * Land to rain on: three layers of smooth noise with the low ground pressed flat, so there are
 * plains for the sediment to end up on. `hillsAcross` is how many hills fit across the map.
 * In a game you would pass your own height map to `rainOnLand` instead.
 */
export function makeNoiseHills(size: number, hillsAcross: number): HeightMap {
  const heights = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++)
      heights[y * size + x] = hillHeight((x / size) * hillsAcross, (y / size) * hillsAcross);
  }
  return { size, heights };
}
