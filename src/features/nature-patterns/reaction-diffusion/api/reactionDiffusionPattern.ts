import type { GpuPattern } from "@/features/nature-patterns/types/naturePattern.types";
import { createSeededRandom } from "@/features/nature-patterns/services/seededRandom";

const SIZE = 256;

/**
 * Start state: substance u = 1 everywhere, with 26 square drops of v. Red channel = u,
 * green = v. Uploaded as RGBA16F (no premultiplied alpha, or it starts empty).
 */
export function createReactionDiffusionSeed(size: number = SIZE): Float32Array {
  const rnd = createSeededRandom(77);
  const d = new Float32Array(size * size * 4);
  for (let i = 0; i < size * size; i++) d[i * 4] = 1;
  for (let k = 0; k < 26; k++) {
    const x = Math.floor(rnd() * size);
    const y = Math.floor(rnd() * size);
    for (let j = -7; j < 8; j++) {
      for (let i = -7; i < 8; i++) {
        const q = (((y + j + size) % size) * size + ((x + i + size) % size)) * 4;
        d[q] = 0.5;
        d[q + 1] = 0.45 + rnd() * 0.1;
      }
    }
  }
  return d;
}

/** Spots, stripes, brain coral: Gray–Scott reaction-diffusion on a 256 × 256 grid. */
export const reactionDiffusionPattern: GpuPattern = {
  kind: "gpu",
  id: "reaction-diffusion",
  name: "Spots, stripes, brain coral",
  span: 1,
  animated: true,
  gpuMs: 0.06,
  a: { label: "Food", min: 0.02, max: 0.065, initial: 0.0545 },
  b: { label: "Decay", min: 0.055, max: 0.067, initial: 0.062 },
  presets: [
    { label: "Brain coral", a: 0.0545, b: 0.062 },
    { label: "Spots", a: 0.03, b: 0.062 },
    { label: "Worms", a: 0.046, b: 0.063 },
    { label: "Holes", a: 0.039, b: 0.058 },
  ],
  text: {
    how: "Two substances on a grid. One eats the other to multiply, and both slowly spread. Only neighbours talk to each other.",
    formula: "change = spread − u·v² + food",
    why: "Alan Turing proposed this in 1952 as the way animals get spots and stripes. Short-range growth against long-range shortage.",
    goodFor:
      "Animal skins, brain coral, lichen and patterns on fish. Grow it once and store it as a texture.",
  },
  glsl: `vec3 col(vec2 p){ vec2 u=p*vec2(1.)+.5,e=vec2(1./256.,0);
  float v=texture(uSim,u).g,gx=texture(uSim,u+e).g-texture(uSim,u-e).g,gy=texture(uSim,u+e.yx).g-texture(uSim,u-e.yx).g;
  float l=.9+2.4*dot(vec2(gx,gy),vec2(.6,-.8)); return mix(vec3(.12,.27,.3),vec3(.93,.62,.46),smoothstep(.08,.3,v))*l; }`,
  simulation: {
    size: SIZE,
    warmupSteps: 3000,
    stepsPerFrame: 16,
    stepMs: 0.02,
    initialState: () => createReactionDiffusionSeed(SIZE),
    stepGlsl: `void main(){ vec2 e=1./vec2(256.),u=gl_FragCoord.xy*e; vec2 c=texture(uSim,u).rg;
  #define S(x,y) texture(uSim,u+vec2(x,y)*e).rg
  vec2 near=.2*(S(1,0)+S(-1,0)+S(0,1)+S(0,-1))+.05*(S(1,1)+S(-1,1)+S(1,-1)+S(-1,-1))-c;   // neighbours minus me
  float eat=c.r*c.g*c.g;
  o=vec4(c+vec2(near.r-eat+A*(1.-c.r), .5*near.g+eat-(A+B)*c.g),0,1); }`,
  },
};
