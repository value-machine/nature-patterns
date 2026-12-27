import type { RiverBasin } from "@/features/nature-patterns/flow-accumulation/api/riverDrainage";

/** A field of numbers on an even grid; cell (0, 0) lies at pixel (`x0`, `y0`), cells are `step` apart. */
interface Field {
  cols: number;
  rows: number;
  x0: number;
  y0: number;
  step: number;
  values: Float32Array;
}

const clamp01 = (v: number): number => Math.min(1, Math.max(0, v));
const mix = (from: number, to: number, t: number): number => from + (to - from) * t;
const smoothstep = (from: number, to: number, v: number): number => {
  const t = clamp01((v - from) / (to - from));
  return t * t * (3 - 2 * t);
};

/** Cubic B-spline weights and columns for every pixel along one side. */
function splineWeights(
  pixels: number,
  { cells, start, step }: { cells: number; start: number; step: number }
): { index: Int32Array; weight: Float32Array } {
  const index = new Int32Array(pixels * 4);
  const weight = new Float32Array(pixels * 4);
  for (let p = 0; p < pixels; p++) {
    const at = (p + 0.5 - start) / step;
    const base = Math.floor(at);
    const t = at - base;
    const s = 1 - t;
    const w = [s * s * s, 3 * t * t * t - 6 * t * t + 4, 3 * s * s * s - 6 * s * s + 4, t * t * t];
    for (let k = 0; k < 4; k++) {
      index[p * 4 + k] = Math.min(cells - 1, Math.max(0, base - 1 + k));
      weight[p * 4 + k] = w[k] / 6;
    }
  }
  return { index, weight };
}

/**
 * Enlarges a field to `width` × `height` with cubic B-splines, so no cell edges show.
 * Second copy of the same idea: `enlargeSmooth` in `droplet-erosion/api/reliefShading.ts`. A third use
 * extracts it (code-style F2).
 */
export function enlargeField(field: Field, width: number, height: number): Float32Array {
  const across = splineWeights(width, { cells: field.cols, start: field.x0, step: field.step });
  const down = splineWeights(height, { cells: field.rows, start: field.y0, step: field.step });
  const lines = new Float32Array(width * field.rows);
  for (let r = 0; r < field.rows; r++) {
    for (let p = 0; p < width; p++) {
      let sum = 0;
      for (let k = p * 4; k < p * 4 + 4; k++)
        sum += across.weight[k] * field.values[r * field.cols + across.index[k]];
      lines[r * width + p] = sum;
    }
  }
  const out = new Float32Array(width * height);
  for (let q = 0; q < height; q++) {
    for (let k = q * 4; k < q * 4 + 4; k++) {
      const from = down.index[k] * width;
      const w = down.weight[k];
      for (let p = 0; p < width; p++) out[q * width + p] += w * lines[from + p];
    }
  }
  return out;
}

/** Calls `visit(x, y, width)` along every river, at most `gap` pixels apart. */
function walkRivers(
  basin: RiverBasin,
  gap: number,
  visit: (x: number, y: number, w: number) => void
): void {
  for (const { points, widths } of basin.rivers) {
    for (let i = 0; i + 1 < widths.length; i++) {
      const [x, y, x2, y2] = points.subarray(i * 2, i * 2 + 4);
      const steps = Math.max(1, Math.ceil(Math.hypot(x2 - x, y2 - y) / gap));
      for (let s = 0; s < steps; s++) {
        const t = s / steps;
        visit(x + (x2 - x) * t, y + (y2 - y) * t, widths[i] + (widths[i + 1] - widths[i]) * t);
      }
    }
  }
}

/** The land's heights moved from its loose points onto an even grid. */
function gridHeights({ land, width, height }: RiverBasin): Field {
  const side = Math.min(width, height);
  const step = side / 150;
  const cols = Math.ceil(width / step) + 4;
  const rows = Math.ceil(height / step) + 4;
  const values = new Float32Array(cols * rows);
  const total = new Float32Array(cols * rows);
  const x0 = -1.5 * step;
  land.height.forEach((h, i) => {
    const gx = (land.x[i] - x0) / step;
    const gy = (land.y[i] - x0) / step;
    for (let r = Math.max(0, Math.ceil(gy - 1.6)); r <= Math.min(rows - 1, gy + 1.6); r++) {
      for (let c = Math.max(0, Math.ceil(gx - 1.6)); c <= Math.min(cols - 1, gx + 1.6); c++) {
        const w = Math.max(0, 1 - ((c - gx) ** 2 + (r - gy) ** 2) / 2.56) ** 2;
        values[r * cols + c] += w * h;
        total[r * cols + c] += w;
      }
    }
  });
  return {
    cols,
    rows,
    x0,
    y0: x0,
    step,
    values: values.map((v, i) => v / Math.max(total[i], 1e-6)),
  };
}

/** How green the land is, 0–1: close to water, and further out along bigger rivers. */
function gridGreen(basin: RiverBasin): Field {
  const side = Math.min(basin.width, basin.height);
  const step = side / 200;
  const cols = Math.ceil(basin.width / step) + 4;
  const rows = Math.ceil(basin.height / step) + 4;
  const values = new Float32Array(cols * rows);
  const x0 = -1.5 * step;
  walkRivers(basin, step, (x, y, w) => {
    const reach = side * 0.0035 + w * 2.4;
    const gx = (x - x0) / step;
    const gy = (y - x0) / step;
    const span = (reach * 2) / step;
    for (let r = Math.max(0, Math.ceil(gy - span)); r <= Math.min(rows - 1, gy + span); r++) {
      for (let c = Math.max(0, Math.ceil(gx - span)); c <= Math.min(cols - 1, gx + span); c++) {
        const far = (Math.hypot(c - gx, r - gy) * step) / reach;
        const at = r * cols + c;
        values[at] = Math.max(values[at], Math.exp(-far * far * 1.3));
      }
    }
  });
  return { cols, rows, x0, y0: x0, step, values };
}

/** Distance from every pixel to the nearest water's edge: below 0 in the water, at most `far` outside. */
function edgeDistance(basin: RiverBasin, far: number): Float32Array {
  const { width, height } = basin;
  const out = new Float32Array(width * height).fill(far);
  walkRivers(basin, 0.9, (x, y, w) => {
    // Thinner than a pixel: keep the line one pixel wide and let it fade instead.
    const half = w < 1 ? w - 0.5 : w / 2;
    const span = half + far;
    for (
      let q = Math.max(0, Math.ceil(y - span - 0.5));
      q <= Math.min(height - 1, y + span - 0.5);
      q++
    ) {
      for (
        let p = Math.max(0, Math.ceil(x - span - 0.5));
        p <= Math.min(width - 1, x + span - 0.5);
        p++
      ) {
        const d = Math.hypot(p + 0.5 - x, q + 0.5 - y) - half;
        if (d < out[q * width + p]) out[q * width + p] = d;
      }
    }
  });
  return out;
}

type Rgb = readonly [number, number, number];
const LOW: Rgb = [214, 178, 132];
const HIGH: Rgb = [150, 98, 70];
const GREEN: Rgb = [62, 92, 52];
const SHALLOW: Rgb = [74, 138, 150];
const DEEP: Rgb = [20, 66, 92];

/** How brightly every pixel is lit from the upper left, 1 on level ground. */
function lightLand(land: Float32Array, width: number, side: number): Float32Array {
  const last = land.length / width - 1;
  return land.map((_, i) => {
    const p = i % width;
    const q = (i - p) / width;
    const across = land[i + (p < width - 1 ? 1 : 0)] - land[i - (p > 0 ? 1 : 0)];
    const down = land[i + (q < last ? width : 0)] - land[i - (q > 0 ? width : 0)];
    return 1 + 0.55 * Math.tanh((across + down) * side * 0.385);
  });
}

/** The basin seen from above as RGBA pixels: dry land in relief, green banks, water on top. */
export function paintBasin(basin: RiverBasin): Uint8ClampedArray {
  const { width, height } = basin;
  const side = Math.min(width, height);
  const land = enlargeField(gridHeights(basin), width, height);
  const green = enlargeField(gridGreen(basin), width, height);
  const light = lightLand(land, width, side);
  const edge = edgeDistance(basin, 1);
  const top = land.reduce((a, b) => Math.max(a, b), 1e-6);
  const pixels = new Uint8ClampedArray(width * height * 4).fill(255);
  land.forEach((h, i) => {
    const high = smoothstep(0.1, 0.95, h / top);
    const deep = smoothstep(0, side * 0.006, -edge[i]);
    const water = clamp01(0.5 - edge[i]);
    for (let c = 0; c < 3; c++) {
      const ground = mix(mix(LOW[c], HIGH[c], high), GREEN[c], green[i] * 0.95) * light[i];
      pixels[i * 4 + c] = mix(ground, mix(SHALLOW[c], DEEP[c], deep), water);
    }
  });
  return pixels;
}
