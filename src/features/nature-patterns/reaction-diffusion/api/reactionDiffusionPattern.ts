import type { GpuPattern } from "@/features/nature-patterns/types/naturePattern.types";
import {
  REACTION_DIFFUSION_SIZE,
  createReactionDiffusionSeed,
} from "@/features/nature-patterns/reaction-diffusion/api/reactionDiffusionSeed";
import seedSource from "@/features/nature-patterns/reaction-diffusion/api/reactionDiffusionSeed.ts?raw";

/** Spots, stripes, brain coral: Gray–Scott reaction-diffusion on a 256 × 256 grid. */
export const reactionDiffusionPattern: GpuPattern = {
  kind: "gpu",
  id: "reaction-diffusion",
  name: "Spots, stripes, brain coral",
  subject: "animals",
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
    size: REACTION_DIFFUSION_SIZE,
    warmupSteps: 3000,
    stepsPerFrame: 16,
    stepMs: 0.02,
    initialState: () => createReactionDiffusionSeed(REACTION_DIFFUSION_SIZE),
    seedSource,
    seedFunction: "createReactionDiffusionSeed",
    channels: "red = u, green = v",
    startState:
      "red (u) = 1 everywhere and green (v) = 0, with a few small random squares of red 0.5 and green 0.5.",
    stepGlsl: `void main(){ vec2 e=1./vec2(256.),u=gl_FragCoord.xy*e; vec2 c=texture(uSim,u).rg;
  #define S(x,y) texture(uSim,u+vec2(x,y)*e).rg
  vec2 near=.2*(S(1,0)+S(-1,0)+S(0,1)+S(0,-1))+.05*(S(1,1)+S(-1,1)+S(1,-1)+S(-1,-1))-c;   // neighbours minus me
  float eat=c.r*c.g*c.g;
  o=vec4(c+vec2(near.r-eat+A*(1.-c.r), .5*near.g+eat-(A+B)*c.g),0,1); }`,
  },
};
