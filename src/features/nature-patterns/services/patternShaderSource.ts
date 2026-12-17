import { GLSL_NOISE } from "@/features/nature-patterns/services/glslNoise";

/** Full-screen triangle; no vertex buffer needed. */
export const PATTERN_VERTEX_SHADER = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;

/**
 * Inputs of the live app: `uRes` canvas pixels, `SPAN` metres across the height, `T` seconds,
 * `A` and `B` the two sliders, `uSim` the simulation state (if any). The copy output declares
 * the same names, with the sliders as named constants instead (see `patternExport`).
 */
export const LIVE_SHADER_DECLARATIONS =
  "uniform vec2 uRes; uniform float SPAN,T,A,B; uniform sampler2D uSim; out vec4 o;";

/** Turns the pixel into a position `p` in metres (centre = 0) and paints `col(p)`. */
export const PATTERN_SHADER_MAIN =
  "void main(){vec2 p=(gl_FragCoord.xy-.5*uRes)/uRes.y*SPAN;o=vec4(col(p),1);}";

/** What goes between the version line and the code: comments, then the inputs. */
export interface ShaderPreamble {
  /** Comment lines (with `//`) placed right after `#version`. */
  comment?: string;
  /** Uniform, constant and output declarations. */
  declarations?: string;
}

function shaderStart({ comment, declarations = LIVE_SHADER_DECLARATIONS }: ShaderPreamble): string {
  const lead = comment ? `${comment}\n` : "";
  return `#version 300 es\n${lead}precision highp float; precision highp sampler2D;\n${declarations}\n`;
}

/** The complete, runnable fragment shader for a pattern's `col` function. */
export function buildPatternFragmentShader(
  patternGlsl: string,
  preamble: ShaderPreamble = {}
): string {
  return `${shaderStart(preamble)}\n// --- noise helpers ---\n${GLSL_NOISE}\n// --- the pattern ---\n${patternGlsl}\n\n${PATTERN_SHADER_MAIN}\n`;
}

/** The fragment shader for one simulation step (no noise library needed). */
export function buildSimulationFragmentShader(
  stepGlsl: string,
  preamble: ShaderPreamble = {}
): string {
  return `${shaderStart(preamble)}${stepGlsl}\n`;
}
