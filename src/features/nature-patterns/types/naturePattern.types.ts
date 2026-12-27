/** One slider of a pattern: what it is called, its range, its start value and (optional) step. */
export interface PatternSlider {
  label: string;
  min: number;
  max: number;
  initial: number;
  /** Omitted: 200 steps across the range. */
  step?: number;
}

/** The four texts shown next to the stage. Plain text, no markup. */
export interface PatternText {
  how: string;
  formula: string;
  why: string;
  goodFor: string;
}

/** A named pair of slider values worth trying. */
export interface PatternPreset {
  label: string;
  a: number;
  b: number;
}

/** What a pattern's start picture shows most clearly; the filter above the thumbnails uses it. */
export type PatternSubject = "sky" | "water" | "ground" | "plants" | "animals" | "ice";

interface PatternBase {
  /** Folder name of the pattern module, e.g. `fractal-clouds`; for a mode, a unique name. */
  id: string;
  name: string;
  /** A mode has the subject of the pattern whose thumbnail it shares. */
  subject: PatternSubject;
  a: PatternSlider;
  b: PatternSlider;
  text: PatternText;
  presets?: PatternPreset[];
  /** Name on the mode switch, for a pattern that has modes or is one. */
  modeLabel?: string;
  /**
   * Other ways to grow the same thing, each a whole pattern with its own sliders, texts and copy.
   * They share this pattern's thumbnail and are chosen with a switch above the sliders.
   */
  modes?: NaturePattern[];
}

/**
 * A small picture with memory: two float textures take turns as "before" and "after".
 * The step shader reads `uSim` and writes the next state; the pattern's `col` reads it back.
 */
export interface PatternSimulation {
  /** Width and height of the state textures, in cells. */
  size: number;
  /** Fragment body (after the shared header) that writes the next state to `o`. */
  stepGlsl: string;
  /** RGBA float state, `size * size * 4` values. */
  initialState: () => Float32Array;
  /** Steps run before the first picture, so there is something to see. */
  warmupSteps: number;
  /** Steps per animation frame while playing. */
  stepsPerFrame: number;
  /** Cost of one step, in milliseconds (independent of the screen size): measured unless `costNote` says otherwise. */
  stepMs: number;
  /** Source of the file that makes `initialState` (no imports but the seeded random helper). */
  seedSource: string;
  /** Name of the function in `seedSource` that returns the start state. */
  seedFunction: string;
  /** What the state texture's channels hold, for the copied code: "red = u, green = v". */
  channels: string;
  /** The start state in words, for the GLSL copy (which has no start-state function). */
  startState: string;
}

/** A pattern each pixel can compute on its own: runs as a fragment shader every frame. */
export interface GpuPattern extends PatternBase {
  kind: "gpu";
  /** Metres shown across the height of the canvas. */
  span: number;
  /** GLSL that defines `vec3 col(vec2 p)`; may use the shared noise library and `T`, `A`, `B`. */
  glsl: string;
  /** Whether the picture changes with time `T` (still pictures have no pause button). */
  animated: boolean;
  /** Cost to fill 824 × 889 px, in milliseconds: measured on a Radeon RX 6600M unless `costNote` says otherwise. */
  gpuMs: number;
  /** Replaces the standard cost sentence, for a cost that was estimated and must say how. */
  costNote?: string;
  simulation?: PatternSimulation;
}

/** What the copy button gives for a CPU pattern (see `patternExport`). */
export interface CpuPatternCopy {
  /** Source of the algorithm file: no imports, so it pastes into any project. */
  algorithmSource: string;
  /** Sources of shared helper files the algorithm imports, put in front of it. */
  helperSources?: string[];
  /** Whether the algorithm takes a `random` function (then the seeded helper is added). */
  usesRandom: boolean;
  /** Name of the function `example` defines: `(width, height) => pieces`. */
  entry: string;
  /**
   * TypeScript that defines `entry` with the sliders read from the constants named `a` and `b`.
   * Its result must equal what `make` places (a test runs both).
   */
  example(names: PatternValueNames): string;
}

/** Names the copy output gives the two slider constants. */
export interface PatternValueNames {
  a: string;
  b: string;
}

/** What makes a CPU pattern keep moving after `make`: a step on the processor every frame. */
export interface CpuPatternMotion<Data> {
  /**
   * Moves `data` on by `seconds`, in place, at the slider values of this moment: a slider steers
   * the running picture instead of starting it again.
   */
  step(data: Data, values: PatternValues, seconds: number): void;
  /** Name of the function `copy.example` defines for it: `(data, seconds) => void`. */
  entry: string;
}

/**
 * A pattern whose pieces depend on each other: placed or grown once on the processor, and moved
 * on every frame when it has `motion`.
 * `make` and `draw` use method syntax so any `CpuPattern<X>` fits in a list of `NaturePattern`.
 */
export interface CpuPattern<Data = unknown> extends PatternBase {
  kind: "cpu";
  copy: CpuPatternCopy;
  /** Place or grow the pieces for a canvas of `width` × `height` pixels. */
  make(width: number, height: number, values: PatternValues): Data;
  /** Paint the pieces made by `make` (the canvas size is `ctx.canvas`). */
  draw(ctx: CanvasRenderingContext2D, data: Data): void;
  /**
   * Omitted: a still picture, made again when a slider or the canvas size changes. A moving one
   * keeps its data when the size changes, so its `draw` must fit the pieces to any canvas.
   */
  motion?: CpuPatternMotion<Data>;
}

/** What a CPU pattern took on this device, in milliseconds; null while not timed. */
export interface CpuPatternTimes {
  makeMs: number | null;
  /** Average of the latest steps of a moving pattern. */
  stepMs: number | null;
}

export type NaturePattern = GpuPattern | CpuPattern;

/** Current slider values of one pattern. */
export interface PatternValues {
  a: number;
  b: number;
}
