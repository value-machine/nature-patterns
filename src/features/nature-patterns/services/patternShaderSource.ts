import { GLSL_NOISE } from "@/features/nature-patterns/services/glslNoise";

/** Full-screen triangle; no vertex buffer needed. */
export const PATTERN_VERTEX_SHADER = `#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;

/**
 * Uniforms every pattern may read: `uRes` canvas pixels, `uSpan` metres across the height,
 * `T` seconds, `A` and `B` the two sliders, `uSim` the simulation state (if any).
 */
export const PATTERN_SHADER_HEADER = `#version 300 es
precision highp float; precision highp sampler2D;
uniform vec2 uRes; uniform float uSpan,T,A,B; uniform sampler2D uSim; out vec4 o;
`;

/** Turns the pixel into a position `p` in metres (centre = 0) and paints `col(p)`. */
export const PATTERN_SHADER_MAIN = `
void main(){vec2 p=(gl_FragCoord.xy-.5*uRes)/uRes.y*uSpan;o=vec4(col(p),1);}`;

/** The complete, runnable fragment shader for a pattern's `col` function. */
export function buildPatternFragmentShader(patternGlsl: string): string {
  return `${PATTERN_SHADER_HEADER}\n// --- shared noise library ---\n${GLSL_NOISE}\n// --- the pattern ---\n${patternGlsl}\n${PATTERN_SHADER_MAIN}\n`;
}

/** The fragment shader for one simulation step (no noise library needed). */
export function buildSimulationFragmentShader(stepGlsl: string): string {
  return `${PATTERN_SHADER_HEADER}${stepGlsl}\n`;
}
