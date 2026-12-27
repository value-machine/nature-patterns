/** The land to paint: a square height map and what the rain changed per cell. */
export interface ReliefInput {
  size: number;
  heights: Float32Array;
  /** Below 0 dug away, above 0 sediment laid down. */
  change: Float32Array;
}

/** The part of a square map that is shown, and how large. */
export interface ReliefFrame {
  width: number;
  height: number;
  /** Cells cut off on each side of the map. */
  edge: number;
}

type Rgb = [number, number, number];

const LOW: Rgb = [78, 118, 70];
const GRASS: Rgb = [132, 152, 82];
const SAND: Rgb = [206, 184, 132];
const FAN: Rgb = [222, 204, 158];
const ROCK: Rgb = [134, 118, 98];

const smoothstep = (from: number, to: number, x: number): number => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

/** Cells per output pixel: the shown part of the map is scaled to cover the output. */
function cellsPerPixel(size: number, { width, height, edge }: ReliefFrame): number {
  return (size - 1 - 2 * edge) / Math.max(width, height);
}

/** For `count` output pixels along one side: the 4 cells each blends and their weights. */
function splineTaps(size: number, count: number, line: { start: number; step: number }) {
  const index = new Int32Array(count * 4);
  const weight = new Float32Array(count * 4);
  for (let n = 0; n < count; n++) {
    const p = line.start + (n + 0.5) * line.step;
    const cell = Math.floor(p);
    const t = p - cell;
    const w = [
      ((1 - t) * (1 - t) * (1 - t)) / 6,
      (3 * t * t * t - 6 * t * t + 4) / 6,
      (-3 * t * t * t + 3 * t * t + 3 * t + 1) / 6,
      (t * t * t) / 6,
    ];
    for (let m = 0; m < 4; m++) {
      index[n * 4 + m] = Math.min(size - 1, Math.max(0, cell - 1 + m));
      weight[n * 4 + m] = w[m];
    }
  }
  return { index, weight };
}

type SplineTaps = ReturnType<typeof splineTaps>;

/** Blends every row of `field` (rows of `size` cells) to the width the taps were made for. */
function stretchRows(field: Float32Array, size: number, taps: SplineTaps): Float32Array {
  const width = taps.index.length / 4;
  const out = new Float32Array(width * (field.length / size));
  for (let row = 0; row < field.length / size; row++) {
    for (let x = 0; x < width; x++) {
      let sum = 0;
      for (let m = x * 4; m < x * 4 + 4; m++)
        sum += field[row * size + taps.index[m]] * taps.weight[m];
      out[row * width + x] = sum;
    }
  }
  return out;
}

/** Blends every column of `field` (rows of `width` values) to the height the taps were made for. */
function stretchColumns(field: Float32Array, width: number, taps: SplineTaps): Float32Array {
  const height = taps.index.length / 4;
  const out = new Float32Array(width * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      let sum = 0;
      for (let m = y * 4; m < y * 4 + 4; m++)
        sum += field[taps.index[m] * width + x] * taps.weight[m];
      out[y * width + x] = sum;
    }
  }
  return out;
}

/**
 * Enlarges the middle of a square map to `width` × `height` with a cubic B-spline: every output
 * value is a soft blend of 4 × 4 cells, so no cell edges can show.
 */
export function enlargeSmooth(field: Float32Array, size: number, frame: ReliefFrame): Float32Array {
  const { width, height, edge } = frame;
  const step = cellsPerPixel(size, frame);
  const longest = Math.max(width, height);
  const across = splineTaps(size, width, { start: edge + ((longest - width) / 2) * step, step });
  const down = splineTaps(size, height, { start: edge + ((longest - height) / 2) * step, step });
  return stretchColumns(stretchRows(field, size, across), width, down);
}

/** How much light ground with slope (sx, sy) catches from the upper left, 45° up: 0 to 1. */
function sunlight(sx: number, sy: number): number {
  return Math.max(0, (0.5 * -sx + 0.5 * -sy + 0.707) / Math.sqrt(1 + sx * sx + sy * sy));
}

/** For each position along a side: the positions 1 before, 1 after, `reach` before and after, kept inside. */
function neighbourSteps(count: number, reach: number): Int32Array {
  const steps = new Int32Array(count * 4);
  [-1, 1, -reach, reach].forEach((step, m) => {
    for (let n = 0; n < count; n++) steps[n * 4 + m] = Math.min(count - 1, Math.max(0, n + step));
  });
  return steps;
}

/** Steepness and brightness of every pixel: [slope, shade] pairs. */
function lightRelief(heights: Float32Array, frame: ReliefFrame, perCell: number): Float32Array {
  const { width, height } = frame;
  // Slopes are measured per cell, so the light does not depend on the picture size.
  // 40 × height per cell; the differences below span two pixels, hence 20.
  const steep = 20 / perCell;
  // Hollows and crests are measured about one cell apart, whatever the picture size.
  const reach = Math.max(1, Math.round(1 / perCell));
  const cols = neighbourSteps(width, reach);
  const rows = neighbourSteps(height, reach).map((y) => y * width);
  const out = new Float32Array(width * height * 2);
  for (let y = 0; y < height; y++) {
    const row = y * width;
    for (let x = 0; x < width; x++) {
      const sx = (heights[row + cols[x * 4 + 1]] - heights[row + cols[x * 4]]) * steep;
      const sy = (heights[rows[y * 4 + 1] + x] - heights[rows[y * 4] + x]) * steep;
      const hollow =
        heights[row + cols[x * 4 + 2]] +
        heights[row + cols[x * 4 + 3]] +
        heights[rows[y * 4 + 2] + x] +
        heights[rows[y * 4 + 3] + x] -
        4 * heights[row + x];
      out[(row + x) * 2] = Math.sqrt(sx * sx + sy * sy);
      // Hollows a little darker, crests a little lighter: this is what makes the gullies readable.
      out[(row + x) * 2 + 1] =
        (0.42 + 0.88 * sunlight(sx, sy)) * (1 - Math.max(-0.12, Math.min(0.55, hollow * 12)));
    }
  }
  return out;
}

/**
 * Colours every pixel: green lowland to sand heights, rock where steep, pale sediment, then light.
 * `light` holds [slope, shade] per pixel. Returns RGBA bytes.
 */
function paintGround(
  heights: Float32Array,
  change: Float32Array,
  light: Float32Array
): Uint8ClampedArray {
  const pixels = new Uint8ClampedArray(heights.length * 4);
  for (let k = 0; k < heights.length; k++) {
    const mid = smoothstep(0.08, 0.38, heights[k]);
    const high = smoothstep(0.4, 0.8, heights[k]);
    const rock = smoothstep(0.6, 1.6, light[k * 2]) * 0.5;
    const laid = smoothstep(0.004, 0.06, change[k]) * 0.8;
    for (let n = 0; n < 3; n++) {
      let v = LOW[n] + (GRASS[n] - LOW[n]) * mid;
      v += (SAND[n] - v) * high;
      v += (ROCK[n] - v) * rock;
      pixels[k * 4 + n] = (v + (FAN[n] - v) * laid) * light[k * 2 + 1];
    }
    pixels[k * 4 + 3] = 255;
  }
  return pixels;
}

/**
 * Paints the land as a map seen from above: colour from height (green lowland to sand heights),
 * bare rock on steep ground and pale sand where the rain laid sediment down, times light from the
 * upper left, with hollows darkened. Returns RGBA bytes for `width` × `height` pixels.
 */
export function shadeRelief(land: ReliefInput, width: number, height: number): Uint8ClampedArray {
  const frame: ReliefFrame = { width, height, edge: Math.round(land.size * 0.04) };
  const heights = enlargeSmooth(land.heights, land.size, frame);
  const change = enlargeSmooth(land.change, land.size, frame);
  return paintGround(heights, change, lightRelief(heights, frame, cellsPerPixel(land.size, frame)));
}
