import type {
  GpuPattern,
  PatternValues,
} from "@/features/nature-patterns/types/naturePattern.types";
import { GLSL_NOISE } from "@/features/nature-patterns/services/glslNoise";
import {
  camelCaseId,
  describeSlider,
  escapeTemplate,
  exportHeader,
  formatNumber,
  sliderConstantNames,
  sliderConstants,
  stripImports,
  usesTime,
} from "@/features/nature-patterns/pattern-export/services/patternExportText";
import seededRandomSource from "@/features/nature-patterns/services/seededRandom.ts?raw";

const VERTEX_SHADER = `const vertexShader = /* glsl */ \`
out vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}\`;`;

/** `uniform float SPAN, T, COVER, LAYERS;` plus `#define A COVER` and B. */
function uniformDeclarations(pattern: GpuPattern, withSpan: boolean): string {
  const names = sliderConstantNames(pattern);
  const floats = [
    withSpan ? "SPAN" : "",
    withSpan && usesTime(pattern.glsl) ? "T" : "",
    names.a,
    names.b,
  ].filter(Boolean);
  const sampler = pattern.simulation ? "uniform sampler2D uSim;\n" : "";
  return `${sampler}uniform float ${floats.join(", ")};\n#define A ${names.a}\n#define B ${names.b}`;
}

/** Uniform entries for the material: SPAN, T (if used) and both sliders with their comments. */
function uniformEntries(pattern: GpuPattern, values: PatternValues): string[] {
  const entries = [
    `    SPAN: { value: ${formatNumber(pattern.span)} }, // metres across the plane`,
  ];
  if (usesTime(pattern.glsl)) entries.push("    T: { value: 0 }, // seconds");
  if (pattern.simulation) entries.push("    uSim: { value: null as THREE.Texture | null },");
  for (const [name, value, slider] of sliderConstants(pattern, values))
    entries.push(`    ${name}: { value: ${formatNumber(value)} }, // ${describeSlider(slider)}`);
  return entries;
}

function displayShader(pattern: GpuPattern): string {
  const glsl = `${uniformDeclarations(pattern, true)}
in vec2 vUv;

// --- noise helpers ---
${GLSL_NOISE}
// --- the pattern ---
${pattern.glsl}

void main() {
  vec2 p = (vUv - 0.5) * SPAN;
  gl_FragColor = vec4(col(p), 1.0);
}`;
  return `const fragmentShader = /* glsl */ \`\n${escapeTemplate(glsl)}\n\`;`;
}

function materialCode(pattern: GpuPattern, values: PatternValues, name: string): string {
  return `export const ${name} = new THREE.ShaderMaterial({
  glslVersion: THREE.GLSL3,
  uniforms: {
${uniformEntries(pattern, values).join("\n")}
  },
  vertexShader,
  fragmentShader,
});`;
}

/**
 * A three.js `ShaderMaterial` for one GPU pattern at the current slider values (uniforms with
 * those defaults); simulated patterns also get the step pass and its start state.
 */
export function buildThreeExport(pattern: GpuPattern, values: PatternValues): string {
  const name = `${camelCaseId(pattern.id)}Material`;
  const usage = `Put it on a plane SPAN metres tall, for example new THREE.Mesh(new THREE.PlaneGeometry(${formatNumber(pattern.span)}, ${formatNumber(pattern.span)}), ${name}). p in the shader is in metres, 0 in the middle of the plane.`;
  const timing = usesTime(pattern.glsl)
    ? `Every frame: ${name}.uniforms.T.value = clock.getElapsedTime();`
    : "It does not change over time: you can also render it once into a texture.";
  const notes = [
    `three.js ShaderMaterial in TypeScript (WebGL 2). ${usage}`,
    pattern.simulation ? "" : timing,
  ];
  const parts = [
    exportHeader(pattern, notes.filter(Boolean)),
    'import * as THREE from "three";',
    VERTEX_SHADER,
    displayShader(pattern),
    materialCode(pattern, values, name),
  ];
  if (pattern.simulation) parts.push(simulationCode(pattern, values, name));
  return `${parts.join("\n\n")}\n`;
}

/** The step shader, start state and ping-pong loop of a simulated pattern (empty without one). */
function simulationCode(pattern: GpuPattern, values: PatternValues, material: string): string {
  const simulation = pattern.simulation;
  if (!simulation) return "";
  const step = `${uniformDeclarations(pattern, false)}\n#define o gl_FragColor\n${simulation.stepGlsl}`;
  const sliders = sliderConstants(pattern, values)
    .map(([name, value]) => `      ${name}: { value: ${formatNumber(value)} },`)
    .join("\n");
  return `// --- the simulation: two float textures take turns as "before" and "after" ---
// --- seeded random numbers ---
${stripImports(seededRandomSource)}

// --- start state ---
${stripImports(simulation.seedSource)}

const stepShader = /* glsl */ \`
${escapeTemplate(step)}
\`;

/**
 * Sets up the simulation on \`renderer\`, runs ${simulation.warmupSteps} steps so there is something to see,
 * and points ${material} at the result. Call step(${simulation.stepsPerFrame}) every frame to keep it growing.
 */
export function createSimulation(renderer: THREE.WebGLRenderer): { step: (count: number) => void } {
  const size = ${simulation.size};
  const options = {
    type: THREE.HalfFloatType,
    wrapS: THREE.RepeatWrapping,
    wrapT: THREE.RepeatWrapping,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    depthBuffer: false,
  };
  const targets = [new THREE.WebGLRenderTarget(size, size, options), new THREE.WebGLRenderTarget(size, size, options)];
  const seed = new THREE.DataTexture(${simulation.seedFunction}(size), size, size, THREE.RGBAFormat, THREE.FloatType);
  seed.wrapS = seed.wrapT = THREE.RepeatWrapping;
  seed.needsUpdate = true;
  const stepMaterial = new THREE.ShaderMaterial({
    glslVersion: THREE.GLSL3,
    uniforms: {
      uSim: { value: seed as THREE.Texture },
${sliders}
    },
    vertexShader: "void main() { gl_Position = vec4(position.xy, 0.0, 1.0); }",
    fragmentShader: stepShader,
  });
  const scene = new THREE.Scene();
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), stepMaterial));
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  let state: THREE.Texture = seed;
  let next = 0;
  const step = (count: number): void => {
    const previous = renderer.getRenderTarget();
    for (let i = 0; i < count; i++) {
      stepMaterial.uniforms.uSim.value = state;
      renderer.setRenderTarget(targets[next]);
      renderer.render(scene, camera);
      state = targets[next].texture;
      next = 1 - next;
    }
    renderer.setRenderTarget(previous);
    ${material}.uniforms.uSim.value = state;
  };
  step(${simulation.warmupSteps});
  return { step };
}`;
}
