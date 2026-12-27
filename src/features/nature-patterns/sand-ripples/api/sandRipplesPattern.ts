import type { GpuPattern } from "@/features/nature-patterns/types/naturePattern.types";

/** Sand ripples: one lopsided wave whose phase is pushed around by noise. */
export const sandRipplesPattern: GpuPattern = {
  kind: "gpu",
  id: "sand-ripples",
  name: "Sand ripples",
  subject: "ground",
  span: 7,
  animated: false,
  gpuMs: 0.22,
  a: { label: "Wobble", min: 0, max: 1, initial: 0.45 },
  b: { label: "Ripples per metre", min: 1, max: 5, initial: 2.4 },
  text: {
    how: "One wave whose steps are pushed around by noise. A second wave inside it makes one side steep and the other gentle.",
    formula: "sin(t + ½·sin t),  t = p + noise",
    why: "Wind lifts grains on the gentle side and drops them over the steep side, so the ridges repeat but never run quite straight.",
    goodFor:
      "Beaches, dunes, shallow sandbanks and sea floors. It stands still, so store it once as a texture.",
  },
  glsl: `float ph(vec2 p){ return 6.283*B*(p.x*.35+p.y*.94)+A*16.*(fbm(p*.45+3.,4)-.5); }
vec3 col(vec2 p){ float t=ph(p),h=sin(t+.55*sin(t));                 // a lopsided wave: gentle up, steep down
  float s=cos(t+.55*sin(t))*(1.+.55*cos(t));
  float g=hash(floor(p*90.));
  vec3 c=mix(vec3(.72,.6,.42),vec3(.93,.83,.63),.5+.5*h); return c*(.86+.17*s+.07*(g-.5)+.16*(fbm(p*1.3,4)-.5)); }`,
};
