import type { GpuPattern } from "@/features/nature-patterns/types/naturePattern.types";

/** Currents and smoke: walk along the height lines of a noise landscape (curl noise). */
export const curlFlowPattern: GpuPattern = {
  kind: "gpu",
  id: "curl-flow",
  name: "Currents and smoke",
  subject: "water",
  span: 9,
  animated: true,
  gpuMs: 1.74,
  a: { label: "Eddy size", min: 0.5, max: 3, initial: 1.5 },
  b: { label: "Streak length", min: 1, max: 16, initial: 12, step: 1 },
  text: {
    how: "Make a smooth hill landscape from noise, then walk around the hills instead of down them.",
    formula: "speed = the slope, turned 90°",
    why: "Water cannot pile up or vanish. Walking along height lines guarantees exactly that, so it looks like a real current.",
    goodFor:
      "Drifting leaves, smoke, plankton and currents. Ask the speed once per drifting thing, not per pixel: per pixel it is the dearest pattern here.",
  },
  glsl: `float psi(vec2 p){ return noise(p/A+vec2(0,T*.06))*A*2.+.35*noise(p/A*2.3-T*.05+8.)*A+.22*p.y; }
vec2 vel(vec2 p){ float e=.03,a=psi(p); return vec2(psi(p+vec2(0,e))-a,a-psi(p+vec2(e,0)))/e; }   // a quarter turn of the slope
vec3 col(vec2 p){ float s=0.,w=0.; vec2 a=p,b=p; int n=int(B);
  for(int i=0;i<n;i++){ a+=normalize(vel(a)+1e-4)*.045; b-=normalize(vel(b)+1e-4)*.045; s+=noise(a*13.)+noise(b*13.); w+=2.; }
  s/=w; s=clamp(.5+(s-.5)*sqrt(float(n))*.95,0.,1.); float sp=length(vel(p));
  return mix(mix(vec3(.07,.19,.24),vec3(.2,.43,.47),s),vec3(.86,.93,.86),smoothstep(.62,1.,s)*smoothstep(.2,1.6,sp)*.9); }`,
};
