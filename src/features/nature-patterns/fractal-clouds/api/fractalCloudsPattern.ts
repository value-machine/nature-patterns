import type { GpuPattern } from "@/features/nature-patterns/types/naturePattern.types";

/** Clouds and fog: a fractal sum of noise, cut at a height. */
export const fractalCloudsPattern: GpuPattern = {
  kind: "gpu",
  id: "fractal-clouds",
  name: "Clouds and fog",
  subject: "sky",
  span: 11,
  animated: true,
  gpuMs: 0.32,
  a: { label: "Cover", min: 0, max: 1, initial: 0.52 },
  b: { label: "Layers", min: 1, max: 7, initial: 6, step: 1 },
  text: {
    how: "Add noise to itself at double the detail and half the strength, again and again. Then cut at a height: above is cloud, below is sky.",
    formula: "sum of noise(2ⁱ·p) / 2ⁱ",
    why: "Air swirls break into smaller swirls, which break into smaller ones. Each step looks like the last, only finer.",
    goodFor:
      "Fog banks, skies and cloud shadows sliding over land. Store it once as a texture and slide it along.",
  },
  glsl: `vec3 col(vec2 p){
  vec2 q=p*.32+vec2(T*.03,0.);
  q+=.5*fbm(q*1.6+T*.02,3);                 // push the input around a little
  float n=fbm(q,int(B)), s=fbm(q+vec2(-.05,.09),int(B));
  float lim=mix(.74,.26,A);                 // the cut-off = how much cloud
  float c=smoothstep(lim,lim+.22,n), sh=smoothstep(lim,lim+.3,s);
  vec3 sea=mix(vec3(.12,.3,.37),vec3(.2,.42,.47),noise(p*.5));
  return mix(sea*(1.-.35*sh),vec3(.93,.95,.95)-.2*clamp(s-n+.1,0.,1.)*2.,c); }`,
};
