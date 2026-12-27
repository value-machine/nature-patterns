import type {
  CpuPattern,
  GpuPattern,
  NaturePattern,
  PatternSimulation,
  PatternValues,
} from "@/features/nature-patterns/types/naturePattern.types";
import {
  buildPatternFragmentShader,
  buildSimulationFragmentShader,
} from "@/features/nature-patterns/services/patternShaderSource";
import {
  describeSlider,
  exportHeader,
  formatGlslFloat,
  formatNumber,
  sliderConstantNames,
  sliderConstants,
  stripImports,
  usesTime,
} from "@/features/nature-patterns/pattern-export/services/patternExportText";
import { buildThreeExport } from "@/features/nature-patterns/pattern-export/services/patternExportThree";
import seededRandomSource from "@/features/nature-patterns/services/seededRandom.ts?raw";

/** The kinds of code the copy button can give. */
export type PatternExportFormat = "glsl" | "three" | "typescript";

export interface PatternExportOption {
  value: PatternExportFormat;
  label: string;
}

const GPU_FORMATS: PatternExportOption[] = [
  { value: "glsl", label: "GLSL" },
  { value: "three", label: "three.js" },
];
const CPU_FORMATS: PatternExportOption[] = [{ value: "typescript", label: "TypeScript" }];

/** Starts each shader in a copy that holds more than one (split there to use them). */
export const SHADER_DIVIDER = "// ===== Shader";

/** The formats a pattern can be copied in; the first is the default. */
export function listPatternExportFormats(pattern: NaturePattern): PatternExportOption[] {
  return pattern.kind === "gpu" ? GPU_FORMATS : CPU_FORMATS;
}

/**
 * Self-contained code for one pattern at the current slider values, built from the same GLSL and
 * algorithm files the app runs. A format the pattern lacks falls back to its first format.
 */
export function buildPatternExport(
  pattern: NaturePattern,
  values: PatternValues,
  format: PatternExportFormat
): string {
  if (pattern.kind === "cpu") return buildTypeScriptExport(pattern, values);
  if (format === "three") return buildThreeExport(pattern, values);
  return pattern.simulation
    ? buildSimulationGlslExport(pattern, pattern.simulation, values)
    : buildGlslExport(pattern, values);
}

/** `const float COVER = 0.52; // slider …` for both sliders, then `#define A COVER` and B. */
function glslSliderConstants(pattern: NaturePattern, values: PatternValues): string {
  const names = sliderConstantNames(pattern);
  const constants = sliderConstants(pattern, values).map(
    ([name, value, slider]) =>
      `const float ${name} = ${formatGlslFloat(value)}; // ${describeSlider(slider)}`
  );
  return [...constants, `#define A ${names.a}`, `#define B ${names.b}`].join("\n");
}

function displayDeclarations(pattern: GpuPattern, values: PatternValues): string {
  return [
    "uniform vec2 uRes; // size of the output in pixels",
    usesTime(pattern.glsl) ? "uniform float T; // time in seconds" : "",
    pattern.simulation
      ? `uniform sampler2D uSim; // the simulation state (${pattern.simulation.channels})`
      : "",
    `const float SPAN = ${formatGlslFloat(pattern.span)}; // metres across the height of the output`,
    glslSliderConstants(pattern, values),
    "out vec4 o;",
  ]
    .filter(Boolean)
    .join("\n");
}

function whenToRun(pattern: GpuPattern): string {
  if (pattern.simulation) return "";
  return usesTime(pattern.glsl)
    ? "Draw it every frame and raise T by the seconds that passed."
    : "It does not change over time: render it once into a texture and reuse it.";
}

function buildGlslExport(pattern: GpuPattern, values: PatternValues): string {
  const comment = exportHeader(pattern, [
    "Plain GLSL ES 3.00 (WebGL 2) fragment shader. Draw it on anything that covers the output, such as a full-screen triangle or quad.",
    "p is a position in metres: SPAN metres across the height of the output, 0 in the middle.",
    whenToRun(pattern),
  ]);
  return buildPatternFragmentShader(pattern.glsl, {
    comment,
    declarations: displayDeclarations(pattern, values),
  });
}

function buildSimulationGlslExport(
  pattern: GpuPattern,
  simulation: PatternSimulation,
  values: PatternValues
): string {
  const size = simulation.size;
  const comment = exportHeader(pattern, [
    `Two plain GLSL ES 3.00 (WebGL 2) fragment shaders, each starting at "${SHADER_DIVIDER}". Keep the state in two ${size} × ${size} float textures (RGBA16F, repeat wrapping) that take turns: shader 1 reads one and writes the other.`,
    `Start state: ${simulation.startState} The three.js format includes the exact start-state function.`,
    `Run shader 1 about ${simulation.warmupSteps} times before the first picture, then ${simulation.stepsPerFrame} times per frame. Shader 2 draws the latest state; a finished pattern can also be stored as a texture.`,
  ]);
  const stepDeclarations = [
    `uniform sampler2D uSim; // the state before this step (${simulation.channels})`,
    glslSliderConstants(pattern, values),
    "out vec4 o;",
  ].join("\n");
  const step = buildSimulationFragmentShader(simulation.stepGlsl, {
    comment,
    declarations: stepDeclarations,
  });
  const display = buildPatternFragmentShader(pattern.glsl, {
    declarations: displayDeclarations(pattern, values),
  });
  return `${SHADER_DIVIDER} 1 of 2: simulation step =====\n${step}\n${SHADER_DIVIDER} 2 of 2: display =====\n${display}`;
}

function buildTypeScriptExport(pattern: CpuPattern, values: PatternValues): string {
  const { copy, motion } = pattern;
  const header = exportHeader(pattern, [
    `Plain TypeScript, no imports. Call ${copy.entry}(width, height) once when the area is made, not every frame: the pieces depend on each other. Sizes are in pixels, or any unit you like.`,
    motion ? `Then call ${motion.entry}(pieces, seconds) every frame to move them on.` : "",
  ]);
  const constants = sliderConstants(pattern, values)
    .map(
      ([name, value, slider]) =>
        `const ${name} = ${formatNumber(value)}; // ${describeSlider(slider)}`
    )
    .join("\n");
  const random = copy.usesRandom
    ? `// --- seeded random numbers ---\n${stripImports(seededRandomSource)}\n\n`
    : "";
  const algorithm = [...(copy.helperSources ?? []), copy.algorithmSource]
    .map(stripImports)
    .join("\n\n");
  return `${header}\n\n${random}// --- the algorithm ---\n${algorithm}\n\n// --- your settings ---\n${constants}\n\n${copy.example(sliderConstantNames(pattern))}\n`;
}
