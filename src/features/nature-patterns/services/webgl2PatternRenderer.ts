import type {
  GpuPattern,
  PatternSimulation,
  PatternValues,
} from "@/features/nature-patterns/types/naturePattern.types";
import {
  PATTERN_VERTEX_SHADER,
  buildPatternFragmentShader,
  buildSimulationFragmentShader,
} from "@/features/nature-patterns/services/patternShaderSource";

/**
 * Which copy of a pattern's simulation to use: the `live` one the stage plays, or a `still` one
 * that a thumbnail grows at the start values, so the two never disturb each other.
 */
export type SimulationCopy = "live" | "still";

/** What a pattern needs for one picture. */
export interface PatternUniforms {
  span: number;
  a: number;
  b: number;
  /** Seconds. */
  time: number;
  /** Which simulation copy to show; `live` when left out. */
  copy?: SimulationCopy;
}

/** Slider values for simulation steps, and the copy to advance (`live` when left out). */
export interface SimulationValues extends PatternValues {
  copy?: SimulationCopy;
}

/**
 * One hidden WebGL2 context draws every GPU pattern; each picture is then copied into the visible
 * 2D canvas. Browsers allow only a handful of WebGL contexts per page, so one shared context
 * lets any number of canvases show live patterns.
 */
export interface Webgl2PatternRenderer {
  /** Paint `pattern` into `canvas` at the canvas's own pixel size. */
  draw: (canvas: HTMLCanvasElement, pattern: GpuPattern, uniforms: PatternUniforms) => void;
  /** Advance the pattern's simulation (no-op for patterns without one). */
  stepSimulation: (pattern: GpuPattern, steps: number, values: SimulationValues) => void;
  /** Put the live simulation at its start state; it then warms up at the values it is shown with. */
  resetSimulation: (pattern: GpuPattern) => void;
  /** Steps run since the last reset. */
  simulationAge: (pattern: GpuPattern, copy?: SimulationCopy) => number;
  /** The still copy is done with: it becomes the live one, or is freed if there is one already. */
  handOverStillSimulation: (pattern: GpuPattern) => void;
  /** True while the graphics chip works on a still copy's steps or its context is lost. */
  isBusy: () => boolean;
  /** False when the device cannot render to float textures (simulations then stay still). */
  supportsSimulation: boolean;
}

interface Program {
  program: WebGLProgram;
  uniform: (name: string) => WebGLUniformLocation | null;
}

interface SimulationState {
  buffers: { texture: WebGLTexture; framebuffer: WebGLFramebuffer }[];
  current: number;
  age: number;
}

function compileProgram(gl: WebGL2RenderingContext, fragmentSource: string): Program {
  const program = gl.createProgram();
  for (const [type, source] of [
    [gl.VERTEX_SHADER, PATTERN_VERTEX_SHADER],
    [gl.FRAGMENT_SHADER, fragmentSource],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) throw new Error("Could not create a shader");
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(shader) ?? "Shader did not compile");
    }
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program) ?? "Shader program did not link");
  }
  const cache = new Map<string, WebGLUniformLocation | null>();
  return {
    program,
    uniform: (name) => {
      if (!cache.has(name)) cache.set(name, gl.getUniformLocation(program, name));
      return cache.get(name) ?? null;
    },
  };
}

function setSimulationFilter(
  gl: WebGL2RenderingContext,
  state: SimulationState,
  filter: number
): void {
  for (const { texture } of state.buffers) {
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
  }
}

function uploadSimulation(
  gl: WebGL2RenderingContext,
  sim: PatternSimulation,
  state: SimulationState
): void {
  const data = sim.initialState();
  // Premultiplied alpha would zero the state (alpha is 0), so the simulation would start empty.
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  for (const { texture, framebuffer } of state.buffers) {
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, sim.size, sim.size, 0, gl.RGBA, gl.FLOAT, data);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  state.age = 0;
}

/** Runs `steps` simulation steps, each reading one texture and writing the other. */
function runSimulationSteps(
  gl: WebGL2RenderingContext,
  state: SimulationState,
  steps: number
): void {
  for (let i = 0; i < steps; i++) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, state.buffers[1 - state.current].framebuffer);
    gl.bindTexture(gl.TEXTURE_2D, state.buffers[state.current].texture);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    state.current = 1 - state.current;
  }
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  state.age += steps;
}

function createSimulationState(
  gl: WebGL2RenderingContext,
  sim: PatternSimulation
): SimulationState {
  const state: SimulationState = {
    buffers: [0, 1].map(() => ({
      texture: gl.createTexture(),
      framebuffer: gl.createFramebuffer(),
    })),
    current: 0,
    age: 0,
  };
  uploadSimulation(gl, sim, state);
  return state;
}

function deleteSimulationState(gl: WebGL2RenderingContext, state: SimulationState): void {
  for (const { texture, framebuffer } of state.buffers) {
    gl.deleteFramebuffer(framebuffer);
    gl.deleteTexture(texture);
  }
}

function setPatternUniforms(
  gl: WebGL2RenderingContext,
  { uniform }: Program,
  u: PatternUniforms & { width: number; height: number }
): void {
  gl.uniform2f(uniform("uRes"), u.width, u.height);
  gl.uniform1f(uniform("SPAN"), u.span);
  gl.uniform1f(uniform("T"), u.time);
  gl.uniform1f(uniform("A"), u.a);
  gl.uniform1f(uniform("B"), u.b);
}

/** Every simulation state: at most one `live` and one `still` copy per pattern. */
function createSimulationStore(gl: WebGL2RenderingContext) {
  const live = new Map<string, SimulationState>();
  const still = new Map<string, SimulationState>();
  const copies = { live, still };
  return {
    clear: (): void => {
      live.clear();
      still.clear();
    },
    /** The state of this copy, made on first use; null for patterns without a simulation. */
    obtain: ({ id, simulation }: GpuPattern, copy: SimulationCopy): SimulationState | null => {
      if (!simulation) return null;
      const state = copies[copy].get(id) ?? createSimulationState(gl, simulation);
      copies[copy].set(id, state);
      return state;
    },
    /** Also claims the live place, so a thumbnail's copy at the start values is not handed over. */
    reset: ({ id, simulation }: GpuPattern): void => {
      const state = live.get(id);
      if (!simulation) return;
      if (state) uploadSimulation(gl, simulation, state);
      else live.set(id, createSimulationState(gl, simulation));
    },
    age: ({ id }: GpuPattern, copy: SimulationCopy = "live"): number =>
      copies[copy].get(id)?.age ?? 0,
    handOverStill: ({ id }: GpuPattern): void => {
      const state = still.get(id);
      if (!state) return;
      still.delete(id);
      if (live.has(id)) deleteSimulationState(gl, state);
      else live.set(id, state);
    },
  };
}

/** Tells, without waiting, whether the chip has finished the work given before the last `mark`. */
function createProgressMarker(gl: WebGL2RenderingContext) {
  let sync: WebGLSync | null = null;
  return {
    mark: (): void => {
      if (sync) gl.deleteSync(sync);
      sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
    },
    isPending: (): boolean =>
      sync !== null && gl.getSyncParameter(sync, gl.SYNC_STATUS) === gl.UNSIGNALED,
  };
}

/** Creates the shared renderer, or `null` when the browser has no WebGL2. */
export function createWebgl2PatternRenderer(): Webgl2PatternRenderer | null {
  const hidden = document.createElement("canvas");
  const gl = hidden.getContext("webgl2", {
    antialias: false,
    alpha: false,
    preserveDrawingBuffer: true,
    powerPreference: "high-performance",
  });
  if (!gl) return null;
  const supportsSimulation = !!(
    gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float")
  );
  const programs = new Map<string, Program>();
  const simulations = createSimulationStore(gl);
  const progress = createProgressMarker(gl);
  // Phones drop the GPU context in the background; after it comes back, rebuild everything.
  hidden.addEventListener("webglcontextlost", (event) => event.preventDefault());
  hidden.addEventListener("webglcontextrestored", () => {
    programs.clear();
    simulations.clear();
  });

  const programFor = (key: string, source: () => string): Program => {
    const found = programs.get(key) ?? compileProgram(gl, source());
    programs.set(key, found);
    return found;
  };

  const simulationFor = (pattern: GpuPattern, copy: SimulationCopy): SimulationState | null =>
    supportsSimulation ? simulations.obtain(pattern, copy) : null;

  const stepSimulation = (pattern: GpuPattern, steps: number, values: SimulationValues): void => {
    const { copy = "live" } = values;
    const sim = pattern.simulation;
    const state = simulationFor(pattern, copy);
    if (!sim || !state) return;
    const { program, uniform } = programFor(`${pattern.id}:step`, () =>
      buildSimulationFragmentShader(sim.stepGlsl)
    );
    gl.useProgram(program);
    gl.activeTexture(gl.TEXTURE1);
    setSimulationFilter(gl, state, gl.NEAREST);
    gl.uniform1i(uniform("uSim"), 1);
    gl.uniform1f(uniform("A"), values.a);
    gl.uniform1f(uniform("B"), values.b);
    gl.viewport(0, 0, sim.size, sim.size);
    runSimulationSteps(gl, state, steps);
    if (copy === "still") progress.mark();
  };

  /** Binds the latest simulation state, smoothed, for the pattern's `col` to read. */
  const bindSimulationForDisplay = (
    pattern: GpuPattern,
    program: Program,
    copy: SimulationCopy
  ): void => {
    const state = simulationFor(pattern, copy);
    if (!state) return;
    gl.activeTexture(gl.TEXTURE1);
    setSimulationFilter(gl, state, gl.LINEAR);
    gl.bindTexture(gl.TEXTURE_2D, state.buffers[state.current].texture);
    gl.uniform1i(program.uniform("uSim"), 1);
    gl.activeTexture(gl.TEXTURE0);
  };

  const draw = (canvas: HTMLCanvasElement, pattern: GpuPattern, u: PatternUniforms): void => {
    const { width, height } = canvas;
    if (!width || !height) return;
    hidden.width = Math.max(hidden.width, width);
    hidden.height = Math.max(hidden.height, height);
    const program = programFor(pattern.id, () => buildPatternFragmentShader(pattern.glsl));
    gl.useProgram(program.program);
    gl.viewport(0, 0, width, height);
    setPatternUniforms(gl, program, { ...u, width, height });
    bindSimulationForDisplay(pattern, program, u.copy ?? "live");
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    // WebGL's origin is bottom-left: the picture sits in the bottom rows of the hidden canvas.
    canvas
      .getContext("2d")
      ?.drawImage(hidden, 0, hidden.height - height, width, height, 0, 0, width, height);
  };

  return {
    draw,
    stepSimulation,
    resetSimulation: (pattern) => {
      if (supportsSimulation) simulations.reset(pattern);
    },
    simulationAge: simulations.age,
    handOverStillSimulation: simulations.handOverStill,
    isBusy: () => gl.isContextLost() || progress.isPending(),
    supportsSimulation,
  };
}

let shared: Webgl2PatternRenderer | null | undefined;

/** The page-wide renderer, created on first use (`null` without WebGL2). */
export function getSharedPatternRenderer(): Webgl2PatternRenderer | null {
  if (shared === undefined) shared = createWebgl2PatternRenderer();
  return shared;
}
