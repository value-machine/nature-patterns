import type { GpuPattern } from "@/features/nature-patterns/types/naturePattern.types";

/** Rain rings: every grid square gives a drop its own time and place. */
export const rainRingsPattern: GpuPattern = {
  kind: "gpu",
  id: "rain-rings",
  name: "Rain rings",
  subject: "water",
  span: 9,
  animated: true,
  gpuMs: 0.28,
  a: { label: "Rain", min: 0, max: 1, initial: 0.5 },
  b: { label: "Ring size", min: 0.3, max: 1, initial: 0.8 },
  text: {
    how: "Divide the water into squares. Each gives a drop its own time and place, and a ring grows from there and fades.",
    formula: "cos(k·(r − v·t)) · fade",
    why: "A drop makes a circle that moves outward. No drop has to be remembered: time and place come from a random number for that square.",
    goodFor: "Rain on puddles, ponds and the sea; also fish rising or small splashes.",
  },
  glsl: `vec3 col(vec2 p){ vec2 sl=vec2(0); vec2 i=floor(p);
  for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)for(int k=0;k<2;k++){ vec2 c=i+vec2(x,y); float u=T*.75+hash(c+float(k)*7.)*9.,n=floor(u),t=u-n;
    if(hash(c+n*1.7+float(k)*3.)>A)continue;                         // no drop here this time
    vec2 q=p-c-hash2(c+n*3.1+float(k)*11.); float r=length(q),x1=(r-t*B)*13.;
    sl+=q/max(r,.02)*cos(x1*1.6)*exp(-x1*x1*.22)*(1.-t)*(1.-t); }
  vec2 n=sl*.8+.12*(vec2(noise(p*1.4+T*.2),noise(p*1.4-T*.2+4.))-.5); float l=dot(n,vec2(-.6,.8));
  return vec3(.17,.31,.36)+vec3(.62,.68,.66)*max(l,0.)*1.3+vec3(.2,.27,.28)*min(l,0.); }`,
};
