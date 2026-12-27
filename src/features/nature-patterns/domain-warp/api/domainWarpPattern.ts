import type { GpuPattern } from "@/features/nature-patterns/types/naturePattern.types";

/** Swirled stone and oil: noise decides where to read the next noise. */
export const domainWarpPattern: GpuPattern = {
  kind: "gpu",
  id: "domain-warp",
  name: "Swirled stone and oil",
  subject: "ground",
  span: 9,
  animated: true,
  gpuMs: 0.3,
  a: { label: "Swirl", min: 0, max: 4, initial: 2.6 },
  b: { label: "Coarseness", min: 0.2, max: 1, initial: 0.42 },
  text: {
    how: "Use noise to decide where you read the next noise. Do that twice and straight patterns get stirred like paint.",
    formula: "noise(p + s·noise(p + s·noise(p)))",
    why: "A liquid carries its colour along while it moves. Shifting the input does the same without simulating any liquid.",
    goodFor:
      "Marble, swirled rock, oil slicks and lava, or bending the outline of a reef, coast or cliff so it looks grown.",
  },
  glsl: `vec3 col(vec2 p){ p*=B;
  vec2 q=vec2(fbm(p+T*.02,5),fbm(p+5.2,5));
  vec2 r=vec2(fbm(p+A*q+1.7,5),fbm(p+A*q+8.3+T*.03,5));   // noise decides where to read the noise
  float n=fbm(p+A*r,5);
  vec3 c=mix(vec3(.1,.2,.2),vec3(.8,.72,.5),smoothstep(.3,.7,n));
  c=mix(c,vec3(.62,.28,.17),.75*smoothstep(.45,.75,r.x)); return mix(c,vec3(.95,.92,.8),.8*smoothstep(.55,.75,q.y*n*2.)); }`,
};
