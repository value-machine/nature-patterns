import type { GpuPattern } from "@/features/nature-patterns/types/naturePattern.types";
import { estimateReworkedCost } from "@/features/nature-patterns/estimated-cost/api/estimatedCost";

/** Cost of the first version, measured on the reference chip; `wind-waves` was timed against it. */
export const FIRST_RIDGES_GPU_MS = 0.3;

/** Mountain ridges: noise folded at zero, so every fold is a crest. */
export const ridgedMountainsPattern: GpuPattern = {
  kind: "gpu",
  id: "ridged-mountains",
  name: "Mountain ridges",
  subject: "ground",
  span: 12,
  animated: false,
  ...estimateReworkedCost(FIRST_RIDGES_GPU_MS, 3),
  a: { label: "Sea level", min: 0, max: 1, initial: 0.3 },
  b: { label: "Sharpness", min: 0.5, max: 4, initial: 1.8 },
  text: {
    how: "Take noise that goes through zero and fold the lower half up. Every place it crossed zero becomes a sharp crest.",
    formula: "1 − |noise|",
    why: "Crests are where two slopes meet. The fold makes exactly such a meeting line.",
    goodFor:
      "Mountain height maps, rocky crests, and small side ridges on top of larger terrain shapes.",
  },
  glsl: `// Gradient noise, about -.7 to .7: unlike hills on a grid, its zero lines run in every direction
float slopeNoise(vec2 p){ vec2 i=floor(p),f=p-i,u=f*f*f*(f*(f*6.-15.)+10.); vec4 a;
  for(int k=0;k<4;k++){ vec2 c=vec2(k&1,k>>1); float t=6.2832*hash(i+c); a[k]=dot(vec2(cos(t),sin(t)),f-c); }
  return mix(mix(a.x,a.y,u.x),mix(a.z,a.w,u.x),u.y); }
float h(vec2 p){ float s=0.,a=.5,w=1.;
  for(int i=0;i<6;i++){ float n=pow(max(1.-1.9*abs(slopeNoise(p)),0.),B);   // fold the noise: every fold is a ridge
    s+=a*n*w; w=clamp(n*1.4,0.,1.); a*=.5; p=mat2(.8,.6,-.6,.8)*p*2.03+9.1; } return s; }
vec3 col(vec2 p){ float e=.03; vec2 q=p*.3+4.7,d=vec2(e*.3,0);
  q+=.24*vec2(slopeNoise(q*1.4+31.3),slopeNoise(q*1.4+57.6));                          // bend the ranges a little
  float z=h(q); vec2 g=vec2(h(q+d)-z,h(q+d.yx)-z)/e;
  float lim=mix(.05,.6,A), px=SPAN/uRes.y, steep=length(g);
  float l=dot(normalize(vec3(-g*1.1,1.)),normalize(vec3(-.55,.75,.75)));   // low sun from the upper left
  float patchy=fbm(p*2.6,3)-.5;
  vec3 c=mix(vec3(.24,.33,.16),vec3(.44,.42,.27),smoothstep(.3,.58,z+patchy*.2));
  c=mix(c,vec3(.43,.38,.33),smoothstep(.75,1.6,steep+patchy*.6+z*.4));                 // bare rock where it is steep
  c=mix(c,vec3(.93,.95,.98),smoothstep(.6,.72,z+patchy*.12-.05*steep));             // snow stays high and off cliffs
  c*=mix(vec3(.3,.35,.45),vec3(1.15,1.1,1.),smoothstep(-.15,.95,l));                 // blue shade, warm light
  vec3 sea=mix(vec3(.08,.24,.33),vec3(.27,.53,.55),smoothstep(lim-.22,lim,z));
  return mix(sea,c,smoothstep(-1.,1.,(z-lim)/(max(steep,.15)*px))); }                    // the coast fades over two pixels`,
};
