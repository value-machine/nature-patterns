import type { GpuPattern } from "@/features/nature-patterns/types/naturePattern.types";

/** Mountain ridges: noise folded at zero, so every fold is a crest. */
export const ridgedMountainsPattern: GpuPattern = {
  kind: "gpu",
  id: "ridged-mountains",
  name: "Mountain ridges",
  subject: "ground",
  span: 12,
  animated: false,
  gpuMs: 0.3,
  a: { label: "Sea level", min: 0, max: 1, initial: 0.3 },
  b: { label: "Sharpness", min: 0.5, max: 4, initial: 1.8 },
  text: {
    how: "Take noise that goes through zero and fold the lower half up. Every place it crossed zero becomes a sharp crest.",
    formula: "1 − |2·noise − 1|",
    why: "Crests are where two slopes meet. The fold makes exactly such a meeting line.",
    goodFor:
      "Mountain height maps, rocky crests, and small side ridges on top of larger terrain shapes.",
  },
  glsl: `float h(vec2 p){ float s=0.,a=.5,w=1.; p*=.3;
  for(int i=0;i<7;i++){ float n=pow(1.-abs(2.*noise(p)-1.),B);   // fold the noise: every fold is a ridge
    s+=a*n*w; w=clamp(n*1.4,0.,1.); a*=.5; p=mat2(.8,.6,-.6,.8)*p*2.03+9.1; } return s; }
vec3 col(vec2 p){ float e=.035,z=h(p); vec2 g=vec2(h(p+vec2(e,0))-z,h(p+vec2(0,e))-z)/e;
  float l=clamp(.62+dot(g,vec2(.55,-.75)),.12,1.35), lim=mix(.05,.6,A);
  vec3 c=mix(vec3(.2,.33,.14),vec3(.42,.4,.3),smoothstep(.28,.5,z)); c=mix(c,vec3(.95),smoothstep(.62,.74,z));
  vec3 sea=mix(vec3(.1,.28,.36),vec3(.3,.56,.57),smoothstep(lim-.2,lim,z));
  return z<lim?sea:c*l; }`,
};
